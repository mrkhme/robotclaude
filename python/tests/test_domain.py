import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import Mock

from robotclaude.domain import EXCLUDED, Project, allowed
from robotclaude.sources import Keyword, Source, libraries
from robotclaude.usage import review

LIB = {"name": "Collections", "libdoc": "Collections.json"}
DOC = {"name": "Collections", "type": "LIBRARY", "specversion": 4, "inits": [],
       "keywords": [{"name": "Append To List", "tags": []}]}
SETTINGS = "*** Settings ***\r\n"
LEAF = "*** Keywords ***\nLeaf Action\n    No Operation"
SHARED = SETTINGS + "Resource    leaf.resource\r\nLibrary    Collections"
SUITE = SETTINGS + "Resource    ../shared.resource\n*** Test Cases ***\nExample\n    "


class InventoryTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.p = Project(self.root)
        self.lib = self.root / LIB["libdoc"]
        self.lib.write_text(json.dumps(DOC))
        (self.root / "leaf.resource").write_text(LEAF)
        (self.root / "shared.resource").write_text(SHARED, newline="")
        self.suite = self.root / "tests" / "s.robot"
        self.suite.parent.mkdir()
        self.suite.write_text(SUITE + "Leaf Action", newline="")
        self.config = self.root / "pyproject.toml"

    def test_isolation(self):
        for folder in EXCLUDED | {"DIST", "NoDe_MoDuLeS", "nested"}:
            directory = self.root / folder
            directory.mkdir(exist_ok=True)
            (directory / "bad.robot.md").touch()
        self.assertFalse(Project(self.root, ["nested"]).check()["errors"])
        self.assertEqual(self.p.check()["errors"][0]["path"], "nested/bad.robot.md")
        self.assertFalse(allowed("../outside.robot"))
        with tempfile.TemporaryDirectory() as other:
            link = self.root / "external"
            if os.name == "nt":
                subprocess.run(["cmd", "/c", "mklink", "/J", str(link), other], check=True, capture_output=True)
            else:
                link.symlink_to(other, target_is_directory=True)
            (Path(other) / "private.resource").write_text(LEAF)
            self.assertEqual(self.p.check()["errors"][0]["code"], "link")
            with self.assertRaises(ValueError):
                self.p._read("external/private.resource")

    def test_precedence_buffers_deletion_and_no_code_execution(self):
        marker = self.root / "loaded"
        (self.root / "Collections.py").write_text(f"open({str(marker)!r}, 'w').close()")
        req = {"method": "review"}
        self.assertEqual(self.p.request(req)["origin"], "standaard")
        self.assertFalse(self.p.check()["complete"])
        self.assertEqual(self.p.request(dict(req, libraries=[LIB]))["origin"], "VS Code")
        self.config.write_text('[tool.robotclaude]\nlibraries = [{ name="Collections", libdoc="Collections.json" }]')
        initial = self.p.request(req)
        self.assertEqual(initial["origin"], "pyproject.toml")
        self.assertEqual(self.p.check()["findings"], [
            {"path": "shared.resource", "line": 3, "kind": "no_usage_found", "import": "Library Collections"}
        ])
        self.assertIn("reason", self.p.request(dict(req, libraries=[]))["items"][0])
        changed = self.p.request(dict(req, buffers={"tests/s.robot": SUITE + "Append To List"}))
        self.assertNotEqual(initial["stamp"], changed["stamp"])
        self.assertIn("leaf.resource", changed["items"][0]["text"])
        self.assertEqual(Project(self.root).request(req), initial)
        self.assertEqual(self.p.request(dict(req, buffers={"tests/s.robot": None})), initial)
        self.suite.unlink()
        self.assertEqual(len(self.p.request(req)["items"]), 2)
        self.lib.write_text("{")
        self.assertEqual(self.p.check()["errors"][0]["code"], "libdoc")
        self.config.write_text("[bad")
        self.assertEqual(self.p.check()["errors"][0]["code"], "config")
        self.assertFalse(marker.exists())

    def test_proposal_reuses_inventory_but_refresh_rechecks_disk(self):
        from unittest.mock import patch

        request = dict(method="batch", target="tests/s.robot", ranges=[[2, 4, 2, 15]])
        for method in ("review", "graph"):
            self.suite.write_text("*** Test Cases ***\nExample\n    Leaf Action")
            leaf = self.root / "leaf.resource"
            leaf.write_text(LEAF)
            self.p.request({"method": method})
            with patch.object(self.p, "_walk", wraps=self.p._walk) as walk:
                first = self.p.request(dict(request, changed=["tests/s.robot"]))
                walk.assert_not_called()
                self.assertIn("leaf.resource", first["edit"]["text"])
                leaf.unlink()
                latest = self.p.request(dict(request, refresh=True))
                walk.assert_called()
                self.assertNotEqual(first["stamp"], latest["stamp"])
                self.assertNotIn("edit", latest)

    def test_unreadable_and_unsupported(self):
        self.suite.write_bytes(b"\xff")
        result = self.p.check()
        self.assertFalse(result["complete"])
        self.assertTrue(all(i["kind"] == "unknown" for i in result["findings"]))
        self.assertEqual(result["errors"][0]["path"], "tests/s.robot")
        self.suite.write_text("| *** Test Cases *** |")
        self.assertEqual(self.p.check()["errors"][0]["code"], "unsupported")


class LibdocTests(unittest.TestCase):
    def test_demo_and_private(self):
        def read(path):
            return (Path("integration-tests/fixtures") / path).read_text(encoding="utf-8"), 23
        source, = libraries([LIB], read, self.fail)
        self.assertEqual((source.kind, source.path, source.revision), ("Library", "Collections", 23))
        self.assertIn(Keyword("Append To List", -1), source.keywords)
        doc = dict(DOC, inits=[{"args": [{"required": False}]}], keywords=[
            {"name": "Open", "tags": [], "lineno": 13},
            {"name": "Hide", "tags": ["robot:private"]}, {"name": "Private", "tags": [], "private": True},
            *({"name": kw, "tags": []} for kw in ("Embedded ${x}", "Two  cells", "New\nline"))])
        source, = libraries([LIB], lambda _: (json.dumps(doc), 1), self.fail)
        self.assertEqual(source.keywords, [Keyword("Open", 12)])

    def test_invalid_configuration(self):
        for path in ("/outside.json", "../outside.json", "a/../outside.json", ".. \\x.json",
                     "C:\\x.json", "https://s/x.json", "\\\\server\\x.json", "x.py", "file:outside.json", ""):
            project = Project(".")
            errors = []
            self.assertFalse(list(libraries([dict(LIB, libdoc=path)], project._read, lambda *e: errors.append(e))))
            self.assertEqual(len(errors), 1)
            self.assertFalse(project.files)
        for config in (None, {}, [None], [{"name": "Bad  Name"}], [LIB, dict(LIB, name="collections")]):
            read = Mock()
            error = Mock()
            self.assertFalse(list(libraries(config, read, error)))
            self.assertTrue(error.called)
            read.assert_not_called()

    def test_invalid_libdoc_isolated(self):
        for bad in ("{", {}, dict(DOC, name="Other"), dict(DOC, specversion=3), dict(DOC, inits=None),
                    dict(DOC, inits=[{"args": [{"required": True}]}]), dict(DOC, inits=[{"args": [{}]}]),
                    dict(DOC, keywords=[{"name": 42}]), dict(DOC, keywords=None), None):
            def read(path):
                if path == "other.json":
                    return json.dumps(dict(DOC, name="Other")), 1
                if bad is None:
                    raise PermissionError
                return ("{" if bad == "{" else json.dumps(bad)), 1
            error = Mock()
            source, = libraries([LIB, {"name": "Other", "libdoc": "other.json"}], read, error)
            self.assertEqual(source.path, "Other")
            self.assertIn("Collections", error.call_args.args[-1])


class UsageTests(unittest.TestCase):
    def review(self, files, incomplete=""):
        lib = Source("Collections", "Library", 1, [Keyword("Append To List", 1)])
        return list(review(files, [lib], incomplete, Mock()))

    def scan(self, call, leaf=LEAF, imports=SHARED):
        return self.review({"leaf.resource": leaf, "shared.resource": imports, "tests/s.robot": SUITE + call})

    def test_lines_and_indirect_usage(self):
        self.assertEqual([(f["line"], f["text"], f.get("reason")) for f in self.scan("Log    hi")], [
            (1, "Resource    leaf.resource", None), (2, "Library    Collections", None),
            (1, "Resource    ../shared.resource", None)])
        for call in ("leaf_action", "leaf.Leaf Action", "Given Leaf Action", "${a}=    Leaf Action"):
            self.assertEqual([f["text"] for f in self.scan(call)], ["Library    Collections"])
        self.assertEqual([f["text"] for f in self.scan("Append To List    ${items}    x")],
                         ["Resource    leaf.resource"])

    def test_direct_and_sibling(self):
        other = "*** Keywords ***\nOther\n    Leaf Action"
        self.assertFalse(any("leaf" in f["text"] for f in self.scan("No Operation", LEAF, SHARED + "\n" + other)))
        findings = self.review({"s.robot": SETTINGS + "Resource    a.resource\nResource    b.resource",
                                "a.resource": LEAF, "b.resource": other})
        self.assertFalse(any("a.resource" in f["text"] for f in findings))

    def test_uncertainty(self):
        for call in ("Run Keyword    Leaf Action", "${kw}", "[Setup]    ${kw}", "IF    1",
                     "| Pipe |", "...    x", "[Template]    X"):
            self.assertEqual(sum("reason" in f for f in self.scan(call)), 3)
        for body in ("*** Variables ***\n${A}    1", SETTINGS + "Resource    shared.resource",
                     SETTINGS + "Resource    unknown.resource", SETTINGS + "Resource    ${path}",
                     SETTINGS + "Library    Foo    AS    Bar", "*** Keywords ***\nOpen ${x}"):
            self.assertTrue(next(f for f in self.scan("Log    ok", body) if f["file"] == "tests/s.robot")["reason"])
        self.assertEqual(self.review({"x.robot": SHARED}, "Onleesbaar")[0]["reason"], "Onleesbaar")
        findings = self.review({"a.robot": SETTINGS + "Resource    ${DIR}/shared.resource",
                                "shared.resource": SHARED, "leaf.resource": LEAF})
        self.assertEqual(sum(f["file"] == "shared.resource" and "reason" in f for f in findings), 2)
