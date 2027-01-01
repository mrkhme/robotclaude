import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

from robotclaude import fix_cli
from robotclaude.domain import Project

BODY = "*** Test Cases ***\r\nCase\r\n    First\r\n"
HEADER = "*** Settings ***\r\n"
SOURCE = "*** Keywords ***\nFirst\n    No Operation\n"
DIAG = ["--diagnostics", "diagnostics.json"]


class ImportCLI(TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.source = self.root / "a.resource"
        self.source.write_text(SOURCE)
        self.suite = self.root / "suite.robot"
        self.suite.write_bytes(BODY.encode())

    def cli(self, *args, code=0):
        result = subprocess.run([sys.executable, "-I", "-m", "robotclaude.cli",
                                 "fix", "imports", self.suite.name, *args],
                                cwd=self.root, capture_output=True)
        self.assertEqual(result.returncode, code, (result.stdout, result.stderr))
        self.assertEqual(result.stderr, b"")
        return json.loads(result.stdout)["files"]

    def diagnostics(self, line=2, broken=False):
        stamp = Project(self.root).request({"method": "status"})["stamp"]
        rows = [{"source": "robotcode", "code": "KeywordNotFound", "range": [line, 4, line, 9]}]
        if broken:
            rows.append({"source": "robotcode", "code": "ResourceNotFound", "range": [1, 12, 1, 24]})
        (self.root / DIAG[-1]).write_text(json.dumps({"stamp": stamp, "files": {self.suite.name: rows}}))

    def test_default_dry_apply_unicode(self):
        intro = "\ufeff# 😀 café\r\n"
        self.suite.write_bytes((intro + BODY).encode())
        self.diagnostics(3)
        proposal, = self.cli(*DIAG)
        self.assertEqual([proposal], self.cli(*DIAG, "--dry-run"))
        self.assertFalse(proposal["applied"])
        self.assertEqual(self.suite.read_bytes(), (intro + BODY).encode())
        applied, = self.cli(*DIAG, "--apply")
        self.assertEqual(applied, dict(proposal, applied=True))
        self.assertEqual(self.suite.read_bytes(), (intro + HEADER + "Resource    a.resource\r\n\r\n" + BODY).encode())

    def test_quick_fix_and_batch_choices(self):
        (self.root / "b.resource").write_text(SOURCE)
        self.diagnostics()
        choice = ["--choose", "First=b.resource"]
        for options in ([], ["--line", "3"]):
            self.cli(*DIAG, *options, "--apply", code=1)
            self.assertEqual(self.suite.read_bytes(), BODY.encode())
            self.cli(*DIAG, *options, "--choose", "First=c.resource", "--apply", code=2)
            report, = self.cli(*DIAG, *options, *choice, "--apply")
            self.assertEqual(report["proposal"]["edit"]["label"], "b.resource")
            self.assertEqual(self.suite.read_bytes(), (HEADER + "Resource    b.resource\r\n\r\n" + BODY).encode())
            self.suite.write_bytes(BODY.encode())

    def test_missing_wrong_and_stale_diagnostics(self):
        report, = self.cli("--apply", code=2)
        self.assertIn("RobotCode", report["error"])
        self.diagnostics(1)
        self.cli(*DIAG, "--apply", code=1)
        self.cli(*DIAG, "--line", "2", "--apply", code=2)
        self.diagnostics()
        self.source.write_text(SOURCE + "# aangepast\n")
        report, = self.cli(*DIAG, "--apply", code=2)
        self.assertIn("gewijzigd", report["error"])
        self.assertEqual(self.suite.read_bytes(), BODY.encode())

    def test_repair_and_move(self):
        text = HEADER + "Resource    oud.resource    # bewaar\r\n" + BODY
        self.suite.write_bytes(text.encode())
        self.diagnostics(4, True)
        report, = self.cli(*DIAG, code=1)
        option, = report["proposal"]["options"]
        self.assertEqual(option["path"], "a.resource")
        self.cli(*DIAG, "--replace", "2=" + option["id"], "--apply")
        self.assertEqual(self.suite.read_bytes(), text.replace("oud.resource", "a.resource").encode())
        self.suite.write_bytes(text.encode())
        folder = self.root / "other"
        folder.mkdir()
        self.source.rename(folder / "oud.resource")
        self.cli("--apply")
        self.assertEqual(self.suite.read_bytes(), text.replace("oud.resource", "other/oud.resource").encode())

    def test_four_variants_same_suite(self):
        folder = self.root / "new"
        folder.mkdir()
        self.source.rename(folder / "a.resource")
        old = "Resource    a.resource\r\n"
        new = old.replace("a.resource", "new/a.resource")
        gone = "Resource    gone.resource\r\n"
        idle = "Library    String\r\n"
        lib = "Library    Collections\r\n"
        body = BODY + "    Append To List\r\n"
        # Usage cannot be proven while a broken dependency remains. For the
        # Unused-only case use the same suite with both broken paths restored.
        for flag, expected in [("--missing", new + gone + idle + lib),
                               ("--broken", new + idle), ("--unused", old + gone),
                               ("", new + lib)]:
            if flag == "--unused":
                self.source.write_text(SOURCE)
                (self.root / "gone.resource").write_text("*** Keywords ***\nKeep\n    No Operation\n")
                body += "    Keep\r\n"
            else:
                self.source.unlink(missing_ok=True)
                (self.root / "gone.resource").unlink(missing_ok=True)
                body = BODY + "    Append To List\r\n"
            data = (HEADER + old + gone + idle + body).encode()
            self.suite.write_bytes(data)
            rows = [{"source": "robotcode", "code": "KeywordNotFound", "range": [7, 4, 7, 18]}]
            stamp = Project(self.root).request({"method": "status"})["stamp"]
            (self.root / DIAG[-1]).write_text(json.dumps({"stamp": stamp, "files": {self.suite.name: rows}}))
            options = [*DIAG] + ([flag] if flag else [])
            proposal, = self.cli(*options, "--dry-run")
            self.assertEqual(self.suite.read_bytes(), data)
            applied, = self.cli(*options, "--apply")
            self.assertEqual(applied, dict(proposal, applied=True))
            self.assertEqual(self.suite.read_bytes(), (HEADER + expected + body).encode(), flag)

    def test_unused_unicode_separator_in_comment(self):
        header = "# hello\u2028world\r\n" + HEADER + "Resource    a.resource\r\n"
        self.suite.write_bytes((header + "Library    String\r\n" + BODY).encode())
        self.cli("--unused", "--apply")
        self.assertEqual(self.suite.read_bytes(), (header + BODY).encode())

    def test_remove_and_partial_results(self):
        row = "Resource    a.resource\r\n"
        for body in (BODY, BODY.replace("First", "Run Keyword    ${name}")):
            data = (HEADER + row + body).encode()
            self.suite.write_bytes(data)
            self.cli("--remove", "2", "--apply", code=2)
            self.assertEqual(self.suite.read_bytes(), data)
        tail = BODY.replace("First", "No Operation")
        self.suite.write_bytes((HEADER + row + tail).encode())
        ok, failed = self.cli("../outside.robot", "--remove", "2", "--apply", code=2)
        self.assertTrue(ok["applied"])
        self.assertFalse(failed["applied"])
        self.assertEqual(self.suite.read_bytes(), (HEADER + tail).encode())

    def test_recheck_and_write_error(self):
        self.diagnostics()
        parser = argparse.ArgumentParser()
        fix_cli.register(parser.add_subparsers())
        args = parser.parse_args(["fix", "imports", self.suite.name, *DIAG, "--apply"])
        old = Path.cwd()
        os.chdir(self.root)
        try:
            before = set(self.root.iterdir())
            plan = fix_cli.proposal(args, self.suite.name)
            with patch.object(os, "replace", side_effect=PermissionError):
                with self.assertRaises(PermissionError):
                    fix_cli.apply(args, self.suite.name, *plan, {})
            self.source.write_text(SOURCE + "# gewijzigd\n")
            with self.assertRaises(ValueError):
                fix_cli.apply(args, self.suite.name, *plan, {})
            self.assertEqual(set(self.root.iterdir()), before)
            self.assertEqual(self.suite.read_bytes(), BODY.encode())
        finally:
            os.chdir(old)

    def test_remove_stale_and_duplicate(self):
        text = HEADER + "Resource    a.resource\r\nLibrary    Collections\r\n" + BODY.replace("First", "No Operation")
        self.suite.write_bytes(text.encode())
        proposal, = self.cli("--remove", "2")
        self.source.write_text(SOURCE + "# aangepast\n")
        self.cli("--remove", "2", "--apply", "--stamp", proposal["proposal"]["stamp"], code=2)
        self.assertEqual(self.suite.read_bytes(), text.encode())
        first, duplicate = self.cli(self.suite.name, "--remove", "2", "--apply", code=2)
        self.assertTrue(first["applied"])
        self.assertFalse(duplicate["applied"])
        self.assertEqual(self.suite.read_bytes(), text.replace("Resource    a.resource\r\n", "").encode())

    def test_multiple_targets_check_earlier_write(self):
        other = self.root / "other.robot"
        other.write_bytes(BODY.encode())
        self.diagnostics()
        path = self.root / DIAG[-1]
        data = json.loads(path.read_text())
        data["files"][other.name] = data["files"][self.suite.name]
        path.write_text(json.dumps(data))
        reports = self.cli(other.name, *DIAG, "--apply")
        self.assertEqual([r["applied"] for r in reports], [True, True])
        self.assertEqual(self.suite.read_bytes(), other.read_bytes())
        project = Project(self.root)
        project.request({"method": "status"})
        with self.assertRaises(ValueError):
            project.stamp([], {self.suite.name: ("old", "stale")})

    def test_repair_sort_and_absolute_path(self):
        text = HEADER + "Resource    oud.resource\r\n" + BODY + "    Convert To Upper Case    abc\r\n"
        self.suite.write_bytes(text.encode())
        req = dict(method="repair", target=self.suite.name, ranges=[[4, 4, 4, 9], [5, 4, 5, 25]],
                   broken=[[1, 12, 1, 24]], selected={"1": ["Library:string", "Resource:a.resource"]})
        result = Project(self.root).request(req)
        self.assertEqual(result["after"], text.replace("oud.resource", "a.resource\r\nLibrary    String"))
        self.suite.write_bytes(text.replace("oud.resource", "C:/other.resource").encode())
        req["broken"] = [[1, 12, 1, 29]]
        self.assertNotIn("after", Project(self.root).request(req))
