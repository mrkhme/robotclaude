from unittest import TestCase

from robotclaude.actions import actions
from robotclaude.catalog import Catalog
from robotclaude.sources import Keyword, Source, normalize

TARGET = "tests/demo.robot"
HEADER = "*** Settings ***\n"
SESSION = "Resource    ../resources/session.resource"
AUTH = "Resource    ../resources/auth.resource"
LIBRARY = "Library    Collections"


def resource(stem, names, imports=()):
    return Source("resources/" + stem + ".resource",
                  keywords=[Keyword(n, i) for i, n in enumerate(names, 1)], resources=list(imports))


auth = resource("auth", ["Log In As Customer", "Reset Account"])
admin = resource("admin", ["Reset Account"])
session = resource("session", ["Start Session"], ["indirect.resource"])
indirect = resource("indirect", ["Check Connection"])
library = Source("Collections", "Library", keywords=[Keyword("Append To List", 1), Keyword("Get From List", 2)])
demo = [auth, admin, session, indirect, library]


def body(names):
    return "*** Test Cases ***\nExample\n    " + "\n    ".join(names)


def run(names, choices=None, sources=demo, text=None):
    text = text or body(names)
    ranges = [[i, 4, i, 4 + len(line.strip())]
              for i, line in enumerate(text.splitlines()) if line.strip() in names]
    result = actions(Catalog(sources), TARGET, text, {"method": "batch", "ranges": ranges, "choices": choices or {}})
    if "edit" in result:
        edit = result["edit"]
        offset = edit["offset"]
        return result["groups"], text[:offset] + edit["text"] + text[offset:]
    return result["groups"], None


class BatchTests(TestCase):
    def test_choice_rechecks_disk_before_watcher_event(self):
        from tempfile import TemporaryDirectory
        from pathlib import Path
        from robotclaude.domain import Project

        with TemporaryDirectory() as root:
            project = Project(root)
            for stem in ("a", "b"):
                Path(root, stem + ".resource").write_text("*** Keywords ***\nReset Account\n    No Operation")
            Path(root, "case.robot").write_text(body(["Reset Account"]))
            req = dict(method="batch", target="case.robot", ranges=[[2, 4, 2, 17]])
            initial = project.request(req)
            first, second = initial["groups"][0]["items"]
            Path(root, second["path"]).unlink()
            latest = project.request(dict(req, choices={"resetaccount": first["id"]}))
            self.assertNotEqual(initial["stamp"], latest["stamp"])

    def test_minimal_and_indirect(self):
        for names in (["Start Session", "Check Connection"], ["check_connection", "START SESSION"]):
            names.extend(["Append To List", "Get From List"])
            self.assertEqual(run(names)[1], HEADER + SESSION + "\n" + LIBRARY + "\n\n" + body(names))
        names = ["Check Connection", "Reset Account", "Append To List"]
        text = HEADER + SESSION + "\n" + AUTH + "\n\n" + body(names)
        self.assertEqual(run(names, text=text)[1], text.replace(AUTH, AUTH + "\n" + LIBRARY))

    def test_choices_and_side_effects(self):
        names = ["Log In As Customer", "Reset Account", "Append To List"]
        groups, result = run(names)
        a, b = groups[1]["items"]
        self.assertEqual([a["path"], b["path"]], [admin.path, auth.path])
        self.assertIn("Reset Account", groups[0]["reason"])
        self.assertEqual(result, HEADER + LIBRARY + "\n\n" + body(names))
        choices = {"resetaccount": a["id"]}
        self.assertEqual(run(names, choices)[1],
                         HEADER + "Resource    ../resources/admin.resource\n" + LIBRARY + "\n\n" + body(names))
        choices["resetaccount"] = None
        self.assertEqual(run(names, choices)[1], result)
        choices["resetaccount"] = b["id"]
        self.assertEqual(run(names, choices)[1], HEADER + AUTH + "\n" + LIBRARY + "\n\n" + body(names))
        choices[normalize(names[0])] = None
        self.assertEqual(run(names, choices)[1], result)
        names = ["Check Connection", "Start Session", "Append To List"]
        groups, result = run(names, {"checkconnection": None})
        self.assertIn("Check Connection", groups[1]["reason"])
        self.assertEqual(result, HEADER + LIBRARY + "\n\n" + body(names))

    def test_protect_existing_calls(self):
        names = ["Start Session", "Append To List"]
        text = HEADER + AUTH + "\n\n" + body([*names, "reset_account"])
        groups, result = run(names, sources=[auth, session, resource("indirect", ["Reset Account"]), library], text=text)
        self.assertIn("Reset Account", groups[0]["reason"])
        self.assertEqual(result, text.replace(AUTH, AUTH + "\n" + LIBRARY))
        names = ["Start Session"]
        text = HEADER + AUTH + "\n" + body([*names, "Auth.reset_account"])
        for folder in ("other/auth", "other/customer"):
            source = resource(folder, ["Start Session", "Reset Account"])
            groups, result = run(names, sources=[auth, source], text=text)
            if folder == "other/auth":
                self.assertIn("Reset Account", groups[0]["reason"])
                self.assertIsNone(result)
            else:
                self.assertIn("other/customer.resource", result)
        self.assertIsNone(run(names, sources=[resource("session", ["Start Session", "Log"])],
                              text=body([*names, "Log"]))[1])
        head = HEADER + "Resource    ../resources/indirect.resource\n"
        more = body([*names, "Check Connection"])
        self.assertEqual(run(names, text=head + more)[1], head + SESSION + "\n" + more)

    def test_uncertain_groups_isolated(self):
        names = ["Start Session", "Append To List"]
        for dep in ("session.resource", "${VAR}/indirect.resource"):
            groups, result = run(names, sources=[session, resource("indirect", ["Check Connection"], [dep]), library])
            self.assertTrue(groups[0]["reason"])
            self.assertEqual(result, HEADER + LIBRARY + "\n\n" + body(names))
        _, result = run(names, sources=[session, resource("indirect", ["Check Connection"], ["missing.resource"]), library])
        self.assertEqual(result, HEADER + SESSION + "\n" + LIBRARY + "\n\n" + body(names))
        names = [f"Call {i}" for i in range(20)]
        groups, result = run(names, sources=[resource("many", names[:18])])
        self.assertEqual([g["lines"] for g in groups if g.get("reason")], [[21], [22]])
        self.assertEqual(result.count("many.resource"), 1)

    def test_bom_comments_and_continuations(self):
        names = ["Log In As Customer", "Append To List"]
        for eol in ("\n", "\r\n"):
            def convert(text):
                return text.replace("\n", eol)
            intro = "\ufeff# intro\n"
            first = intro + HEADER + "Variables  some.py\n...    arg\n"
            tail = "# bewaar\n\n" + body(names)
            self.assertEqual(run(names, text=convert(first + tail))[1],
                             convert(first + "Resource  ../resources/auth.resource\nLibrary  Collections\n" + tail))
            self.assertEqual(run(names, text=convert(intro + tail))[1],
                             convert(intro + "# bewaar\n\n" + HEADER + AUTH + "\n" + LIBRARY + "\n\n" + body(names)))
            self.assertIsNone(run(names, text=convert(HEADER + first[len(intro):] + tail))[1])

    def test_distinct_coverage_and_conflict_paths(self):
        names = ["Login", "Log_In", "Logout"]
        sources = [resource("admin", ["Login"]), resource("auth", ["Login"], ["other.resource"]),
                   resource("other", ["Logout"])]
        groups, _ = run(names, sources=sources)
        self.assertEqual([i["detail"][:3] for i in groups[0]["items"]], ["1/2", "2/2"])
        groups, _ = run(names, sources=[resource("auth", names[::2]), sources[0]])
        groups, _ = run(names, {"login": groups[0]["items"][0]["id"]},
                        sources=[resource("auth", names[::2]), sources[0]])
        self.assertIn("admin.resource", groups[1]["reason"])
        self.assertIn("auth.resource", groups[1]["reason"])
