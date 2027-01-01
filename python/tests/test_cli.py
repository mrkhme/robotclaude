import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class CliTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix="Robot proef ü ")
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.suite = self.root / "é.robot"
        self.exe = Path(sys.executable).with_name("robotclaude.exe")

    def test_help_and_version(self):
        from robotclaude import __version__

        def call(*args):
            result = subprocess.run([self.exe, *args], cwd=self.root, capture_output=True, timeout=10)
            self.assertEqual((0, b""), (result.returncode, result.stderr))
            return result.stdout.decode()

        help_text = call()
        self.assertEqual(help_text, call("--help"))
        for command in ("check imports", "convert", "graph", "suggest", "references",
                        "catalog", "status", "fix imports"):
            self.assertIn("robotclaude " + command, help_text)
            self.assertIn("robotclaude " + command, call(*command.split(), "--help"))
        self.assertEqual(__version__, call("--version").strip())
        bad = subprocess.run([self.exe, "onbekend"], cwd=self.root, capture_output=True)
        self.assertEqual((2, b""), (bad.returncode, bad.stdout))
        self.assertTrue(bad.stderr)

    def snapshot(self):
        return {p.name: hashlib.sha256(p.read_bytes()).digest()
                for p in self.root.iterdir() if p.is_file()}

    def check(self, code, *options):
        before = self.snapshot()
        def run():
            return subprocess.run([self.exe, "check", "imports", self.root, *options],
                                  cwd=self.root.parent, capture_output=True, timeout=8)
        first = run()
        self.assertEqual(code, first.returncode, first)
        self.assertEqual(first.stdout, run().stdout)
        self.assertEqual(before, self.snapshot())
        if options:
            self.assertFalse(first.stderr)
            obj = json.loads(first.stdout)
            self.assertEqual(obj["schemaVersion"], 1)
            self.assertEqual(obj["complete"], code != 2)
            self.assertNotIn(str(self.root), str(obj))
            return obj
        return first.stdout.decode()

    def report(self, code):
        return self.check(code, "--format", "json")

    def test_clean_and_unused(self):
        source = self.root / "a.resource"
        source.write_text("*** Keywords ***\nHello\n    No Operation\n")
        suite = "*** Settings ***\nResource    a.resource\n*** Test Cases ***\nTest\n    "
        self.suite.write_text(suite + "Hello\n")
        self.assertEqual(self.report(0)["findings"], [])
        self.suite.write_text(suite + "No Operation\n")
        self.assertIn("é.robot:2 Resource", self.check(1))
        finding, = self.report(1)["findings"]
        self.assertEqual((finding["path"], finding["line"], finding["kind"]),
                         ("é.robot", 2, "no_usage_found"))
        (self.root / "other.robot").write_text(suite + "Run Keyword    Hello\n")
        report = self.report(2)
        self.assertEqual({f["kind"] for f in report["findings"]}, {"unknown", "no_usage_found"})
        self.assertTrue(all(f.get("reason") for f in report["findings"] if f["kind"] == "unknown"))

    def test_coverage(self):
        self.assertTrue(self.report(2)["errors"])
        self.suite.write_bytes(b"\xff")
        self.assertTrue(self.report(2)["errors"])
        self.suite.write_text("*** Test Cases ***\nExample\n    No Operation\n")
        (self.root / "pyproject.toml").write_text("[[")
        self.assertTrue(self.report(2)["errors"])

    def test_arguments_and_project_code(self):
        (self.root / "bad.py").write_text("raise AssertionError('project code')\n")
        self.suite.write_text("*** Settings ***\nLibrary    bad    TOP_SECRET\n")
        self.assertNotIn("TOP_SECRET", str(self.report(2)))
