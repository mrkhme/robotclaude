from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

from robotclaude.actions import actions, replacement
from robotclaude.catalog import Catalog, resource_source
from robotclaude.domain import Project

NAMES = ["Alpha Repair", "Beta Repair", "Gamma Repair", "Delta Repair"]
HEAD = "*** Settings ***\r\nResource    oud.resource    # keep\r\n"
TEXT = HEAD + "*** Test Cases ***\r\nExample\r\n" + "".join("    "+n+"\r\n" for n in NAMES + NAMES[:1])


def source(path, names, head=""):
    return resource_source(path, head+"*** Keywords ***\n"+"".join(n+"\n    No Operation\n" for n in names), 1)


def check(sources, text=TEXT, selected=None):
    req = dict(method="repair", broken=[[1, 12, 1, 24]], selected=selected or {},
               ranges=[[i, 4, i, len(row)] for i, row in enumerate(text.splitlines()) if row.strip() in NAMES])
    return actions(Catalog(sources), "demo.robot", text, req)


class Repairs(TestCase):
    def test_unique_names_indirect_equal_scores(self):
        sources = [source("authentication.resource", NAMES),
                   source("a.resource", [], "*** Settings ***\nResource    authentication.resource\n"),
                   source("old.resource", ["Other"])]
        options = check(sources)["options"]
        self.assertEqual([o["path"] for o in options], ["a.resource", "authentication.resource"])
        self.assertTrue(all("4/4" in o["detail"] and "5, 9" in o["detail"] for o in options))
        self.assertEqual(check(sources, selected={"1": [options[1]["id"]]})["after"],
                         TEXT.replace("oud.resource", "authentication.resource"))
        self.assertFalse(check(sources[-1:])["options"])

    def test_reject_unsafe(self):
        for head in ("*** Variables ***\n", "*** Settings ***\nResource    x.resource\n", "*** Settings ***\nResource    demo.robot\n",
                     "*** Variables ***\n@{x}    unsafe\n"):
            self.assertFalse(check([source("x.resource", NAMES, head)])["options"])
        a = source("x.resource", NAMES)
        self.assertFalse(check([a], TEXT+"    Log    @{missing}\n")["options"])
        self.assertFalse(check([a], TEXT.replace("oud.resource", "x.resource"))["options"])
        b = source("b.resource", NAMES[:1])
        self.assertNotIn("after", check([a,b], selected={"1":["Resource:x.resource","Resource:b.resource"]}))
        c = source("c.resource", NAMES + ["Keep Me"])
        self.assertFalse(check([c], TEXT+"    Keep Me\n")["options"])

    def test_moved_without_diagnostics(self):
        text = HEAD + "*** Keywords ***\r\nStart Session\r\n    Alpha Repair\r\n"
        moved = source("check/oud.resource", NAMES, "*** Settings ***\nLibrary    Unknown\n")
        self.assertTrue(check([moved])["options"])
        req = {"method": "batch", "ranges": []}
        edit = actions(Catalog([moved]), "session.resource", text, req)["edit"]
        start = edit["offset"]
        self.assertEqual(text[:start] + edit["text"] + text[start + edit["length"]:],
                         text.replace("oud.resource", "check/oud.resource"))
        chain = source("check/oud.resource", NAMES, "*** Settings ***\nResource    child.resource\n")
        child = source("check/child.resource", ["Indirect Call"])
        chained = actions(Catalog([chain, child]), "session.resource", text+"    Indirect Call\r\n", req)
        self.assertEqual(chained["edit"], edit)
        collision = source("check/oud.resource", NAMES + ["Log"])
        self.assertNotIn("edit", actions(Catalog([collision]), "session.resource", text+"    Log    keep\r\n", req))
        for sources in ([moved, source("duplicate/oud.resource", NAMES)],
                        [source("check/oud.resource", ["Unrelated"])],
                        [source("check/oud.resource", NAMES, "*** Settings ***\nResource    ../session.resource\n")]):
            self.assertNotIn("edit", actions(Catalog(sources), "session.resource", text, req))


class BatchRepair(TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.suite = self.root / "suite.robot"
        self.site = self.root / ".venv/Lib/site-packages"
        self.site.mkdir(parents=True)
        self.interpreter = self.root / ".venv/Scripts/python.exe"
        self.interpreter.parent.mkdir()
        self.interpreter.touch()

    def apply(self, text, variant="broken", **extra):
        self.suite.write_bytes(text.encode())
        project = Project(self.root, ["excluded"])
        request = dict(method="batch", target=self.suite.name, ranges=[], variant=variant,
                       interpreter=str(self.interpreter))
        result = project.request(dict(request, **extra))
        self.assertEqual(result["reasons"], [error["message"] for error in project.errors])
        self.assertEqual(text.encode(), self.suite.read_bytes())
        return replacement(text, result["edit"]) if "edit" in result else text

    def test_move_then_remove_static_only(self):
        (self.root / "new").mkdir()
        for filename, name in [("oud", NAMES[0]), ("beta", NAMES[1])]:
            (self.root / f"new/{filename}.resource").write_text("*** Keywords ***\n" + name + "\n    No Operation\n")
        missing = "Resource    gone.resource\r\n"
        text = HEAD + "Resource    beta.resource\r\n" + missing + TEXT[len(HEAD):]
        moved = text.replace("oud.resource", "new/oud.resource").replace("beta.resource", "new/beta.resource")
        self.assertEqual(self.apply(text, "missing"), moved)
        self.assertEqual(self.apply(text), moved.replace(missing, ""))
        self.assertEqual(self.apply(text, "all"), moved.replace(missing, ""))

    def test_uncertain_paths_and_buffers(self):
        for path in ("../outside.resource", "excluded/gone.resource", ".venv/gone.resource",
                     "bad\\gone.resource", "${ROOT}/gone.resource", "other.txt"):
            text = TEXT.replace("oud.resource", path)
            self.assertEqual(self.apply(text), text)
        self.assertEqual(self.apply(TEXT, buffers={"OUD.resource": "*** Keywords ***\n"}), TEXT)
        source = self.root / "oud.resource"
        source.write_bytes(b"\xff")
        self.assertEqual(self.apply(TEXT), TEXT)
        source.write_text("*** Keywords ***\n")
        self.assertEqual(self.apply(TEXT), TEXT)

    def test_possible_replacement_outside_supported_call_cells(self):
        (self.root / "new.resource").write_text("*** Keywords ***\nLogin\n    No Operation\n")
        for call in ("Given Login", "Run Keyword    Login", "Login\tparam"):
            text = HEAD + "*** Test Cases ***\r\nCase\r\n    " + call + "\r\n"
            self.assertEqual(self.apply(text), text)
        text = HEAD + "Suite Setup    Login\r\n*** Test Cases ***\r\nCase\r\n    No Operation\r\n"
        self.assertEqual(self.apply(text), text)

    def test_suite_used_as_resource_with_different_case(self):
        (self.root / "keep.resource").write_text("*** Keywords ***\nKeep Me\n    No Operation\n")
        (self.root / "consumer.robot").write_text("*** Settings ***\nResource    Suite.robot\n"
                                                  "*** Test Cases ***\nCase\n    Keep Me\n")
        text = "*** Settings ***\nResource    keep.resource\n*** Keywords ***\nLocal\n    No Operation\n"
        self.assertEqual(self.apply(text, "unused"), text)

    def test_dynamic_row_kept_and_independent_static_removed(self):
        dynamic = "Resource    ${ROOT}/😀.resource\r\n"
        text = HEAD + dynamic + TEXT[len(HEAD):]
        self.assertEqual(self.apply(text, broken=[[2, 12, 2, 31]]),
                         text.replace("Resource    oud.resource    # keep\r\n", ""))

    def test_returned_file_invalidates_other_removal(self):
        self.suite.write_bytes((HEAD + "Resource    gone.resource\r\n" + TEXT[len(HEAD):]).encode())
        (self.root / "oud.resource").write_text("*** Keywords ***\n")
        result = Project(self.root).request(dict(method="batch", variant="broken", target=self.suite.name,
                                                 ranges=[], broken=[[1, 12, 1, 24]]))
        self.assertIn("Geen actuele padcel", result["reasons"])
        self.assertNotIn("edit", result)

    def test_removed_positions_survive_split(self):
        for letter, name in zip("ab", NAMES):
            (self.root / f"{letter}.resource").write_text("*** Keywords ***\n" + name + "\n    No Operation\n")
        tail = "*** Test Cases ***\r\nCase\r\n    Alpha Repair\r\n    Beta Repair\r\n"
        text = HEAD.replace("    # keep", "") + "Resource    gone.resource\r\nLibrary    Browser\r\n" + tail
        self.suite.write_bytes(text.encode())
        result = Project(self.root).request(dict(method="batch", variant="broken", target=self.suite.name,
                                                 interpreter=str(self.interpreter), broken=[[1, 12, 1, 24]],
                                                 ranges=[[6, 4, 6, 16], [7, 4, 7, 15]],
                                                 selected={"1": ["Resource:a.resource", "Resource:b.resource"]}))
        self.assertEqual(result["removed"], [2, 3])
        self.assertEqual(replacement(text, result["edit"]),
                         HEAD.replace("oud.resource    # keep", "a.resource\r\nResource    b.resource") + tail)

    def test_replacement_or_explicit_skip(self):
        for letter, name in zip("ab", NAMES):
            (self.root / f"{letter}.resource").write_text("*** Keywords ***\n" + name + "\n    No Operation\n")
        request = dict(broken=[[1, 12, 1, 24]], ranges=[[4, 4, 4, 16], [5, 4, 5, 15]])
        self.assertEqual(self.apply(TEXT, selected={"1": []}, **request), TEXT)
        self.assertEqual(self.apply(TEXT), TEXT)
        selected = {"1": ["Resource:a.resource", "Resource:b.resource"]}
        self.assertEqual(self.apply(TEXT, selected=selected, **request),
                         TEXT.replace("oud.resource    # keep", "a.resource    # keep\r\nResource    b.resource"))
        (self.root / "a.resource").write_text("*** Settings ***\nResource    b.resource\n")
        (self.root / "b.resource").write_text("*** Settings ***\nResource    a.resource\n"
                                              "*** Keywords ***\nAlpha Repair\n    No Operation\n")
        self.assertEqual(self.apply(TEXT, **request), TEXT)

    def test_missing_library_requires_absence_and_complete_usage(self):
        row = "Library    Browser\n"
        text = "*** Settings ***\n" + row + "*** Test Cases ***\nCase\n    No Operation\n"
        self.assertEqual(self.apply(text), text.replace(row, ""))
        self.assertEqual(self.apply(text, "missing"), text)
        for call in ("New Browser", "Browser.New Page", "Unknown", "Run Keyword    ${name}"):
            used = text.replace("No Operation", call)
            self.assertEqual(self.apply(used), used)
        unknown = text.replace("Browser", "MissingLibrary")
        self.assertEqual(self.apply(unknown), unknown)
        self.assertEqual(self.apply(text, interpreter="missing"), text)
        with patch("robotclaude.references.read", return_value=b"{}"):
            self.assertEqual(self.apply(text), text)
        (self.site / "robotframework_browser-19.3.1.dist-info").mkdir()
        self.assertEqual(self.apply(text), text)

    def test_missing_library_used_by_consumer(self):
        self.suite = self.root / "common.resource"
        (self.root / "consumer.robot").write_text("*** Settings ***\nResource    common.resource\n"
                                                  "*** Test Cases ***\nCase\n    New Browser\n")
        text = "*** Settings ***\nLibrary    Browser\n*** Keywords ***\nStart\n    No Operation\n"
        self.assertEqual(self.apply(text), text)
