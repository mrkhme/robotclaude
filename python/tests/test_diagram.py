import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from robotclaude.diagram import folders, markdown
from robotclaude.graph import graph

EXAMPLES = Path(__file__).resolve().parents[2] / "examples"


class DiagramTest(unittest.TestCase):
    def test_labels_and_markings(self):
        graph = {
            "identity": "a" * 64,
            "nodes": [
                {"id": "A.robot", "kind": "suite", "label": "A.robot"},
                {"id": "Common.resource", "kind": "resource", "label": "Common.resource"},
                {"id": "lib:Collections", "kind": "library", "label": "Collections"},
                {"id": "Other", "kind": "resource", "reach": "unreachable",
                 "label": '"]\nclick n1 "https://example.org"\n%%{init}\n<script>```'},
            ],
            "edges": [
                {"from": "A.robot", "to": "Common.resource", "line": 1, "cycle": False, "detail": "",
                 "keywords": ["New Browser (5)", "+ 2 andere keywords", '"]\n%%{init}%%\n<script>']},
                {"from": "Common.resource", "to": "lib:Collections", "line": 4, "cycle": False,
                 "detail": "", "usage": "no_usage_found"},
            ],
        }
        output = markdown(graph)
        self.assertNotRegex(output, r"\nclick|https:|<script|%%|onbereikbaar")
        self.assertIn("stroke-dasharray", output)
        self.assertIn('-.->|"geen gebruik"|', output)
        self.assertIn("New Browser (5) · + 2 andere keywords", output)
        self.assertEqual(output.count("```"), 2)
        header, body = output.split("\n", 1)
        self.assertEqual(header, f"<!-- RobotClaude {graph['identity']} {hashlib.sha256(body.encode()).hexdigest()} -->")
        mmd = markdown(graph, {"format": "mmd"})
        header, source = mmd.split("\n", 1)
        self.assertEqual(header, f"%% RobotClaude {graph['identity']} {hashlib.sha256(source.encode()).hexdigest()}")
        self.assertEqual(body, f"```mermaid\n{source}```\n")

    def test_nested_folders_and_types(self):
        files = {"a/b/Login.robot": "*** Settings ***\nResource    Login.resource",
                 "a/b/Login.resource": "*** Settings ***\nLibrary    Collections",
                 "c/Login.resource": ""}
        data = dict(graph(files, [], [], {}), identity="b" * 64)
        output = markdown(data)
        self.assertRegex(output, r'subgraph \w+\["a"\]\n  subgraph \w+\["b"\]')
        self.assertIn('["suite · Login"]:::suite', output)
        self.assertEqual(output.count('["resource · Login"]:::resource'), 2)
        self.assertIn('("library · Collections"):::library', output)
        self.assertNotRegex(output, r"\.robot|\.resource|\|\s*\"\d+")
        flat = markdown(data, {"groupByFolder": False})
        self.assertNotIn("subgraph", flat)
        self.assertIn("a/b/Login", flat)
        self.assertIn("c/Login", flat)

    def test_parallel_imports(self):
        files = {"a/x.robot": "*** Settings ***\nResource    ../b/shared.resource",
                 "a/y.robot": "*** Settings ***\nResource    ../b/shared.resource",
                 "b/shared.resource": "*** Settings ***\nLibrary    Collections\nResource    shared.resource"}
        data = graph(files, [], [], {})
        data["edges"][0]["usage"] = "no_usage_found"
        grouped = folders(data)
        self.assertEqual(len(grouped["nodes"]), 3)
        self.assertEqual(len(grouped["edges"]), 2)
        self.assertIn("interne cyclus", grouped["nodes"][1]["warnings"])
        self.assertEqual(grouped["edges"][0], {"from": "folder:a", "to": "folder:b",
                                               "cycle": False, "detail": "1 van 2 zonder gebruik"})
        self.assertEqual(grouped["edges"][1]["to"], "lib:Collections")

    def cli(self, root, *options, code=0):
        cli = Path(sys.executable).with_name("robotclaude.exe")
        result = subprocess.run([cli, "graph", root, *options], capture_output=True, timeout=10)
        self.assertEqual(result.returncode, code, result)
        if not code:
            self.assertFalse(result.stderr)
        return result

    def test_reference_exports(self):
        for project, flags in [("demo", []), ("routes", []), ("routes", ["--usage"])]:
            with self.subTest(project=project, flags=flags):
                output = self.cli(EXAMPLES / project, *flags).stdout
                explicit = self.cli(EXAMPLES / project, *flags, "--level", "files", "--depth", "-1",
                                    "--format", "markdown").stdout
                self.assertEqual(output, explicit)
                if project == "routes":
                    self.assertEqual(output.decode().count("resource · Common"), 1)
                    self.assertEqual(output.decode().count("cyclus"), 2)

    def test_filtered_reachability(self):
        root = EXAMPLES / "routes"
        report = json.loads(self.cli(root, "--format", "json", "--dependencies", "First.robot", "Second.robot").stdout)
        self.assertEqual(report["suites"], 2)
        self.assertEqual(len(report["edges"]), 5)
        self.assertFalse(any(e["cycle"] for e in report["edges"]))
        output = self.cli(root, "--dependencies", "links\\Steps.resource").stdout.decode()
        self.assertIn("resource · Common", output)
        self.assertNotRegex(output, r"First|Second|stroke-dasharray")
        cycle = self.cli(root, "--usage", "--dependencies", "los/A.resource").stdout.decode()
        self.assertEqual(cycle.count("cyclus · onzeker"), 2)
        self.assertEqual(cycle.count("stroke-dasharray:4 3"), 2)

    def test_cli_options(self):
        root = EXAMPLES / "routes"
        output = self.cli(root, "--level", "keywords", "--format", "mmd", "--dependencies", "links",
                          "--depth", "2", "--no-group-by-folder", "--exclude-library", "Collections",
                          "--exclude-resource", "Common.resource", "--max-keywords-per-edge", "2").stdout.decode()
        self.assertTrue(output.startswith("%% RobotClaude "))
        self.assertIn("links/Steps", output)
        self.assertNotRegex(output, r"```|subgraph|Common|Collections")
        grouped = json.loads(self.cli(root, "--level", "folders", "--format", "json").stdout)
        self.assertEqual({n["kind"] for n in grouped["nodes"]}, {"folder", "library"})
        for flag, value in [("--impact", "lib:Collections"), ("--depth", "4"), ("--format", "html"),
                            ("--dependencies", "../x.robot"), ("--max-keywords-per-edge", "0")]:
            with self.subTest(flag=flag):
                bad = self.cli(root, flag, value, code=2)
                self.assertFalse(bad.stdout)
                self.assertTrue(bad.stderr)

    def test_incomplete(self):
        with tempfile.TemporaryDirectory() as folder:
            suite = Path(folder) / "é.robot"
            original = b"*** Settings ***\r\nResource    missing.resource\r\nLibrary    Collections\r\n"
            suite.write_bytes(original)
            partial = self.cli(folder, code=2)
            self.assertIn("suite · é", partial.stdout.decode())
            self.assertIn(b"Collections", partial.stdout)
            self.assertIn(b"Regel 2", partial.stderr)
            report = self.cli(folder, "--format", "json", code=2)
            self.assertFalse(report.stderr)
            self.assertEqual(json.loads(report.stdout)["errors"][0]["path"], suite.name)
            self.assertFalse(self.cli(suite, code=2).stdout)
            self.assertEqual(list(Path(folder).iterdir()), [suite])
            self.assertEqual(suite.read_bytes(), original)
