from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

from robotclaude.catalog import Catalog, parse
from robotclaude.domain import Project
from robotclaude.sources import Keyword, Source

TARGET = "tests/login.robot"
NAME = "Log In As Customer"
KEYWORDS = "*** Keywords ***\n"
SETTINGS = "*** Settings ***\n"


def resource(path, name=NAME, imports=()):
    return Source(path, revision=7, keywords=[Keyword(name, 5)], resources=list(imports))


class CatalogTests(TestCase):
    def test_definitions_and_tags(self):
        text = ("*** Comments ***\nGeen Keyword\n*** Keywords ***\n# Overgeslagen\nEigen_Naam\n    No Operation\n"
                "Verborgen\n    [Tags]    voorbeeld\n    ...    robot:private\n    No Operation\nZoek $" +
                "{naam}\n    No Operation\n")
        self.assertEqual(parse("", text).keywords, [Keyword("Eigen_Naam", 4), Keyword("Verborgen", 6, True)])
        text = SETTINGS + "Keyword Tags    robot:private\n" + KEYWORDS + "A\n    No Operation\nB    iets\n    Log    X"
        self.assertEqual(parse("", text).keywords, [Keyword("A", 3, True)])

    def test_robot_framework_reference(self):
        from robot.running import ResourceFile
        for name in ("auth", "admin"):
            text = Path(f"examples/demo/resources/{name}.resource").read_text(encoding="utf-8")
            reference = [Keyword(k.name, k.lineno - 1, k.private)
                         for k in ResourceFile.from_string(text).keywords if not k.embedded]
            self.assertEqual(parse("", text).keywords, reference)
            self.assertIn("Reset Account", [k.name for k in reference])

    def test_bom_comments_aliases_and_uncertainty(self):
        source = parse("", "\ufeff*** Settings ***\r\nResource    ../my resources/a.resource    # tekst\r\n"
                       "Library    Collections    AS    C\r\nLibrary    String\r\n...    WITH NAME    S\r\n"
                       "*** Test Cases ***\r\nResource    Niet")
        self.assertEqual(source.resources, ["../my resources/a.resource"])
        self.assertEqual(source.libraries, ["Collections", "String"])
        self.assertFalse(source.unsafe)
        for row in ("Resource    ${ROOT}/a.resource", "Library    ${module}",
                    "Library    Collections    AS    ${alias}", "Resource",
                    "Library    Collections    AS    C\nLibrary    String    AS    C"):
            self.assertTrue(parse("", SETTINGS + row).unsafe)

    def test_normalization_order_and_ids(self):
        a = resource("res/a.resource")
        b = resource("res/b.resource")
        library = Source("Collections", "Library", keywords=a.keywords)
        target = parse(TARGET, "")
        for query, prefix, count in (("log_in_as_customer", False, 1), ("LOG  IN asCUSTOMER", False, 1),
                                     ("log in", False, 0), ("log_in", True, 1), ("log_in_as_costumer", False, 0)):
            items, _ = Catalog([a]).search(target, query, prefix)
            self.assertEqual(len(items), count)
            if count:
                self.assertEqual([items[0][k] for k in ("normalized", "name", "line", "revision")],
                                 ["loginascustomer", NAME, 5, 7])
        sources = [b, library, a, resource("z.resource", NAME + " Again")]
        items, _ = Catalog(sources).search(target, NAME, True)
        self.assertEqual([k["path"] for k in items], ["Collections", a.path, b.path, "z.resource"])
        self.assertEqual(len({k["id"] for k in items}), 4)
        self.assertEqual(Catalog(reversed(sources)).search(target, NAME, True)[0], items)

    def test_visibility(self):
        a = resource("res/a.resource")
        middle = resource("res/middle.resource", "Middle", ["a.resource"])
        catalog = Catalog([a, resource("res/b.resource"), middle, Source("Collections", "Library", keywords=a.keywords)])
        for text in (KEYWORDS + "log_in_as_customer\n    No Operation",
                     SETTINGS + "Resource    ../res/a.resource\nResource    ../res/./a.resource",
                     SETTINGS + "Resource    ../res/middle.resource", SETTINGS + "Library    Collections    AS    C",
                     SETTINGS + "Library    Collections    WITH NAME    C"):
            self.assertFalse(catalog.search(parse(TARGET, text), "log", True)[0])
        for path in ("${DIR}/a.resource", "../../../outside.resource"):
            items, reasons = catalog.search(parse(TARGET, SETTINGS + "Resource    " + path), "log", True)
            self.assertFalse(items)
            self.assertTrue(reasons)
        for row in ("Resource    ../absent.resource", "Library    Browser"):
            items, reasons = catalog.search(parse(TARGET, SETTINGS + row), "log", True)
            self.assertEqual(len(items), 3)
            self.assertIn("Onbekende bron", str(reasons))

    def test_cycles_duplicates_private_and_depth(self):
        a = resource("res/a.resource")
        bad = [resource("goal.resource"), resource("return.resource", "Log Return", ["goal.resource"]),
               resource("one.resource", "Log One", ["two.resource"]),
               resource("two.resource", "Log Two", ["one.resource"]),
               resource("bad.resource", "Log Bad", ["missing.resource"]),
               parse("hidden.resource", KEYWORDS + NAME + "\n    [Tags]    robot:private"),
               parse("double.resource", KEYWORDS + NAME + "\nlog_in_as_customer")]
        target = parse("goal.resource", "")
        items, reasons = Catalog([a, *bad]).search(target, "log", True)
        self.assertEqual([item["path"] for item in items], ["bad.resource", a.path])
        self.assertIn("Terugpad", str(reasons))
        self.assertIn("Cyclus", str(reasons))
        self.assertFalse(Catalog([a, a]).search(target, "log", True)[0])
        chain = [resource(f"{i}.resource", f"Test {i}", [f"{i + 1}.resource"]) for i in range(1000)]
        items, reasons = Catalog(chain).search(target, "Test 0")
        self.assertFalse(items)
        self.assertIn("Te diepe", str(reasons))

    def test_changes_and_warm_reads(self):
        with TemporaryDirectory() as folder:
            project = Project(folder)
            target = "demo.robot"
            (Path(folder) / target).touch()
            source = Path(folder) / "x.resource"
            source.write_text(KEYWORDS + "Old\n    No Operation")
            req = {"method": "catalog", "target": target}
            old = project.request(req)
            with patch.object(project, "_read", side_effect=AssertionError):
                self.assertEqual(project.request(req), old)
            new = project.request(dict(req, buffers={source.name: KEYWORDS + "New\n    No Operation"}))
            self.assertNotEqual(old["stamp"], new["stamp"])
            self.assertEqual(next(i["name"] for i in new["items"] if i["kind"] == "Resource"), "New")
            self.assertEqual(project.request(dict(req, buffers={source.name: None})), old)
            source.rename(Path(folder) / "y.resource")
            renamed = project.request(dict(req, changed=["x.resource", "y.resource"]))
            self.assertEqual([i["path"] for i in renamed["items"] if i["kind"] == "Resource"], ["y.resource"])
            (Path(folder) / "y.resource").unlink()
            self.assertFalse(any(i["kind"] == "Resource" for i in project.request(dict(req, changed=["y.resource"]))["items"]))
            with self.assertRaises(ValueError):
                project.request(dict(req, target="../demo.robot"))

    def test_robot_role_and_independent_sources(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "demo.robot").write_text("*** Tasks ***\nExample\n    Deep Login")
            good = KEYWORDS + "Deep Login\n    No Operation\n"
            (root / "a.robot").write_text(good)
            (root / "bad.resource").write_text(SETTINGS + "Library    Missing\n" + good)
            (root / "private.robot").write_text(good + "    [Tags]    robot:private\n")
            (root / "invalid.robot").write_text(KEYWORDS + "Deep Login\n    IF    True\n")
            project = Project(root)
            req = dict(method="fix", target="demo.robot", line=2)
            result = project.request(req)
            self.assertEqual([item["edit"]["label"] for item in result["items"]], ["a.robot", "bad.resource"])
            for reason in ("bad.resource", "Library:missing", "invalid.robot"):
                self.assertIn(reason, str(result["reasons"]))
            project.request(dict(req, buffers={"bad.resource": ""}))
            for suffix in ("*** Tasks ***", "*** Test Cases ***"):
                self.assertFalse(project.request(dict(req, buffers={"a.robot": good+suffix}))["items"])
            self.assertFalse(project.request(dict(req, buffers={"a.robot": good.replace("Deep", "New")}))["items"])
            (root / "deep").mkdir()
            (root / "a.robot").rename(root / "deep/a.robot")
            moved = project.request(dict(req, buffers={"a.robot": None}, changed=["deep/a.robot"]))
            self.assertEqual(moved["items"][0]["edit"]["label"], "deep/a.robot")

    def test_branches_below_common_parent(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            caller = "web/team/tests/login/api/case.robot"
            source = "web/team/shared/n1/n2/auth.robot"
            for path in (caller, source):
                (root / path).parent.mkdir(parents=True)
            (root / caller).write_text("*** Test Cases ***\nExample\n    Deep Login")
            (root / source).write_text(KEYWORDS + "Deep Login\n    No Operation\n")
            project = Project(root)
            expected = "Resource    ../../../shared/n1/n2/auth.robot"
            for method in ("fix", "completion", "batch"):
                result = project.request(dict(method=method, target=caller, line=2, character=14,
                                              ranges=[[2, 4, 2, 14]]))
                plan = result if method == "batch" else result["items"][0]
                self.assertIn(expected, plan["edit"]["text"])
