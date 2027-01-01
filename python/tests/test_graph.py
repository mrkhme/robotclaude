import unittest

from robotclaude.graph import graph

SETTINGS = "*** Settings ***\n"
SHARED = {
    "a.robot": SETTINGS + "Resource    a/Common.resource",
    "b.robot": SETTINGS + "Resource    b/Common.resource",
    "a/Common.resource": SETTINGS + "Resource    ../Common.resource",
    "b/Common.resource": SETTINGS + "Resource    ../Common.resource",
    "Common.resource": SETTINGS + "Library    Collections",
    "idle.resource": "",
}


class GraphTests(unittest.TestCase):
    def test_shared(self):
        errors = []
        result = graph(SHARED, [], errors, {})
        self.assertFalse(errors)
        self.assertEqual(result, graph(dict(reversed(SHARED.items())), [], [], {}))
        self.assertEqual(result["suites"], 2)
        self.assertEqual(len(result["nodes"]), 7)
        self.assertEqual(len(result["edges"]), 5)
        self.assertIn({"from": "Common.resource", "to": "lib:Collections", "line": 1,
                       "detail": "", "cycle": False}, result["edges"])

    def test_cycles(self):
        files = {"a.resource": SETTINGS + "Resource    b.resource",
                 "b.resource": SETTINGS + "Resource    a.resource",
                 "c.resource": SETTINGS + "Resource    a.resource\nResource    c.resource"}
        self.assertEqual([e["cycle"] for e in graph(files, [], [], {})["edges"]], [True, True, False, True])

    def test_long_chain(self):
        files = {f"{n}.resource": SETTINGS + f"Resource    {n+1}.resource" for n in range(1500)}
        files["1500.resource"] = ""
        edges = graph(files, [], [], {})["edges"]
        self.assertEqual(len(edges), 1500)
        self.assertFalse(any(e["cycle"] for e in edges))

    def test_gaps(self):
        errors = []
        files = {"__init__.robot": SETTINGS + "Resource    missing.resource\nResource    ${dir}/x.resource\n"
                 "Resource    ../other.resource\nLibrary    C:/secret/path\n"
                 "Library    App    password    AS    Alias"}
        result = graph(files, [], errors, {})
        self.assertEqual(len(errors), 5)
        self.assertEqual(result["suites"], 0)
        self.assertEqual(len(result["edges"]), 1)
        self.assertEqual(result["edges"][0]["detail"], "1 argument(en) · alias Alias")
        self.assertNotIn("secret", str(result) + str(errors))
        self.assertNotIn("password", str(result) + str(errors))

    def test_selection(self):
        with self.assertRaises(ValueError):
            graph(SHARED, [], [], {"starts": ["lib:Collections"], "direction": "impact"})
        sub = graph(SHARED, [], [], {"starts": ["a.robot"], "direction": "dependencies"})
        self.assertEqual(sub["suites"], 1)
        self.assertEqual(len(sub["edges"]), 3)
        self.assertNotIn("b.robot", str(sub))
        both = graph(SHARED, [], [], {"starts": ["a/Common.resource", "b/Common.resource"], "direction": "dependencies"})
        self.assertEqual(both["suites"], 0)
        self.assertEqual(len(both["edges"]), 3)
        for starts in ([], "a.robot", ["a.robot", "../outside.robot"], [None], ["lib:Missing"]):
            with self.assertRaises(ValueError):
                graph(SHARED, [], [], {"starts": starts, "direction": "dependencies"})

    def test_depth(self):
        names = ["a/A.resource", "a/sub/B.resource", "C.resource", "D.resource", "E.resource", "F.resource"]
        files = dict(zip(names, [SETTINGS + "Resource    " + path for path in
                                 ("sub/B.resource", "../../C.resource", "D.resource", "E.resource", "F.resource", "C.resource")]))
        files["another.resource"] = ""
        req = {"starts": ["a"], "direction": "dependencies"}
        for depth, count in [(0, 2), (1, 3), (2, 4), (3, 5), (-1, 6)]:
            result = graph(files, [], [], dict(req, depth=depth))
            self.assertEqual({n["id"] for n in result["nodes"]}, set(names[:count]))
            self.assertEqual(len(result["edges"]), count if depth == -1 else count-1)
        req.update(starts=["a.robot"], excludeResources=["a/**/*.resource"])
        result = graph(SHARED, [], [], dict(req, depth=2))
        self.assertEqual([n["id"] for n in result["nodes"]], ["Common.resource", "a.robot"])
        self.assertFalse(result["edges"])
        self.assertNotIn("lib:", str(graph(SHARED, [], [], dict(req, excludeLibraries=["Collections"]))))
        for options in ({"depth": True}, {"depth": 4}, {"depth": -2}, {"level": "impact"}, {"format": "html"},
                        {"maxKeywordsPerEdge": 0}, {"maxKeywordsPerEdge": 1.2}, {"excludeLibraries": "bad"}):
            with self.assertRaises(ValueError):
                graph(SHARED, [], [], options)

    def test_reach_before_filters(self):
        req = {"starts": ["Common.resource"], "direction": "dependencies"}
        result = graph(SHARED, [], [], req)
        self.assertEqual(result["suites"], 0)
        self.assertNotIn("reach", result["nodes"][0])
        self.assertEqual(result["nodes"][0]["id"], "Common.resource")
        cycle = {"a.resource": SETTINGS + "Resource    b.resource",
                 "b.resource": SETTINGS + "Resource    a.resource"}
        result = graph(cycle, [], [], {"usage": True})
        self.assertTrue(all(n["reach"] == "unreachable" for n in result["nodes"]))
        self.assertTrue(all(e["cycle"] and e["usage"] == "unknown" and e["reason"] for e in result["edges"]))
        cycle["s.robot"] = SETTINGS + "Resource    missing.resource"
        errors = []
        result = graph(cycle, [], errors, {"starts": ["a.resource"], "direction": "dependencies"})
        self.assertTrue(errors)
        self.assertEqual(result["suites"], 0)
        self.assertTrue(all(n["reach"] == "unknown" for n in result["nodes"]))


class SnapshotTests(unittest.TestCase):
    def setUp(self):
        from pathlib import Path
        from tempfile import TemporaryDirectory
        from robotclaude.domain import Project

        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.project = Project(self.root, ["outside"])
        for path, text in SHARED.items():
            file = self.root / path
            file.parent.mkdir(exist_ok=True)
            file.write_text(text, encoding="utf8")

    def test_refresh(self):
        (self.root / "outside").mkdir()
        (self.root / "outside/hidden.robot").touch()
        (self.root / "readme.robot.md").touch()
        req = {"method": "graph", "starts": ["b.robot", "Common.resource"], "direction": "dependencies"}
        before = self.project.request(req)
        self.assertEqual(before["errors"][0]["path"], "readme.robot.md")
        self.assertEqual(len(before["edges"]), 3)
        after = self.project.request(dict(req, buffers={"b/Common.resource": "", "../bad.robot": "",
                                                        "outside/hidden.robot": ""}))
        self.assertEqual(len(after["edges"]), 2)
        self.assertNotEqual(before["stamp"], after["stamp"])
        self.assertEqual(self.project.request(dict(req, buffers={"b/Common.resource": None})), before)
        (self.root / "Common.resource").unlink()
        with self.assertRaises(ValueError):
            self.project.request(req)

    def test_same_usage_as_cli(self):
        from unittest.mock import patch

        (self.root / "lib.json").write_text('{"type":"LIBRARY","specversion":4,"name":"Collections",'
                                             '"inits":[],"keywords":[{"name":"Append To List","tags":[]}]}')
        (self.root / "pyproject.toml").write_text('[tool.robotclaude]\n'
                                                   'libraries=[{name="Collections",libdoc="lib.json"}]')
        with patch("robotclaude.graph.review") as review:
            result = self.project.request({"method": "graph"})
            review.assert_not_called()
        self.assertFalse(any("usage" in e for e in result["edges"]))
        req = {"method": "graph", "usage": True}
        result = self.project.request(req)
        self.assertFalse(result["errors"])
        self.assertEqual([(e["from"], e["line"]+1, e["usage"]) for e in result["edges"]],
                         [(f["path"], f["line"], f["kind"]) for f in self.project.check()["findings"]])
        self.assertTrue(all(e["usage"] == "no_usage_found" for e in result["edges"]))
        override = self.project.request(dict(req, libraries=[]))
        self.assertNotEqual(result["stamp"], override["stamp"])
        self.assertTrue(all(e["usage"] == "no_usage_found" for e in override["edges"]))
        dynamic = self.project.request(dict(req, buffers={"a.robot": SHARED["a.robot"] +
                                                         "\n*** Test Cases ***\nTest\n    Run Keyword    ${kw}"}))
        self.assertIn("Dynamische", dynamic["edges"][0]["reason"])
