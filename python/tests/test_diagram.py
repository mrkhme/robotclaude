import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from robotclaude.diagram import markdown

EXAMPLES = Path(__file__).resolve().parents[2] / "examples"


class DiagramTest(unittest.TestCase):
    def test_labels_and_markings(self):
        graph = {
            "nodes": [
                {"id": "A.robot", "kind": "suite", "label": "A.robot"},
                {"id": "Common.resource", "kind": "resource", "label": "Common.resource"},
                {"id": "lib:Collections", "kind": "library", "label": "Collections"},
                {"id": "Other", "kind": "resource", "reach": "unreachable",
                 "label": '"]\nclick n1 "https://example.org"\n%%{init}\n<script>```'},
            ],
            "edges": [
                {"from": "A.robot", "to": "Common.resource", "line": 1, "cycle": False, "detail": ""},
                {"from": "Common.resource", "to": "lib:Collections", "line": 4, "cycle": False,
                 "detail": "", "usage": "no_usage_found"},
            ],
        }
        output = markdown(graph)
        self.assertNotRegex(output, r"\nclick|https:|<script|%%|onbereikbaar")
        self.assertIn("stroke-dasharray", output)
        self.assertIn('n1 -.->|"5 · geen gebruik"| n2', output)
        self.assertEqual(output.count("```"), 2)
        header, body = output.split("\n", 1)
        self.assertEqual(header, f"<!-- RobotClaude {hashlib.sha256(body.encode()).hexdigest()} -->")

    def cli(self, root, *options, code=0):
        cli = Path(sys.executable).with_name("robotclaude.exe")
        result = subprocess.run([cli, "graph", root, *options], capture_output=True, timeout=10)
        self.assertEqual(result.returncode, code, result)
        if not code:
            self.assertFalse(result.stderr)
        return result

    def test_reference_exports(self):
        # Byte-for-byte compatibility with generated files from 0.17.1.
        for project, flags, digest in [
            ("demo", [], "c6adbf5b632087fbe8dae8d252f00faf7550a75e81836415d7a8e26384862a40"),
            ("routes", [], "793d64b3b8c80121ef5ecefa0a30c957626f5a2d593deeb5467fb6489c7c1c95"),
            ("routes", ["--usage"], "7685aa9295c1f7a3087f517567ef1d3a8ffaf87da3074aac139d29af900cf6c8"),
        ]:
            with self.subTest(project=project, flags=flags):
                output = self.cli(EXAMPLES / project, *flags).stdout
                self.assertEqual(hashlib.sha256(output).hexdigest(), digest)

    def test_filtered_reachability(self):
        root = EXAMPLES / "routes"
        impact = json.loads(self.cli(root, "--format", "json", "--impact", "lib:Collections").stdout)
        self.assertEqual(impact["suites"], 2)
        self.assertEqual(len(impact["edges"]), 5)
        self.assertFalse(any(e["cycle"] for e in impact["edges"]))
        output = self.cli(root, "--dependencies", "links\\Steps.resource").stdout.decode()
        self.assertIn("Common.resource", output)
        self.assertNotRegex(output, r"First.robot|Second.robot|stroke-dasharray")
        cycle = self.cli(root, "--usage", "--impact", "los/A.resource").stdout.decode()
        self.assertEqual(cycle.count("cyclus · onzeker"), 2)
        self.assertEqual(cycle.count("stroke-dasharray:4 3"), 2)
        self.assertIn(b"Selecteer", self.cli(root, "--impact", "../x.robot", code=2).stderr)
        self.assertFalse(self.cli(root, "--impact", "a", "--dependencies", "b", code=2).stdout)

    def test_incomplete(self):
        with tempfile.TemporaryDirectory() as folder:
            suite = Path(folder) / "é.robot"
            original = b"*** Settings ***\r\nResource    missing.resource\r\nLibrary    Collections\r\n"
            suite.write_bytes(original)
            partial = self.cli(folder, code=2)
            self.assertIn("é.robot", partial.stdout.decode())
            self.assertIn(b"Collections", partial.stdout)
            self.assertIn(b"Regel 2", partial.stderr)
            report = self.cli(folder, "--format", "json", code=2)
            self.assertFalse(report.stderr)
            self.assertEqual(json.loads(report.stdout)["errors"][0]["path"], suite.name)
            self.assertFalse(self.cli(suite, code=2).stdout)
            self.assertEqual(list(Path(folder).iterdir()), [suite])
            self.assertEqual(suite.read_bytes(), original)
