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

    def test_required_input_per_target(self):
        data = (HEADER + "Library    String\r\n" + BODY).encode()
        self.suite.write_bytes(data)
        second = self.root / "second.robot"
        second.write_bytes(BODY.encode())
        self.diagnostics(4)
        path = self.root / DIAG[-1]
        payload = json.loads(path.read_text())
        row, = payload["files"][self.suite.name]
        for rows in (None, [], [dict(row, source="other")], [dict(row, code="Other")],
                     [dict(row, range=[4, 4, 4, 10])], [dict(row, range=[4, 4, 4, True])],
                     [dict(row, code="ResourceNotFound")]):
            payload["files"] = {} if rows is None else {self.suite.name: rows}
            path.write_text(json.dumps(payload))
            code = 1 if rows and rows[0]["range"][-1] == 10 else 2
            report, = self.cli(*DIAG, "--apply", code=code)
            self.assertFalse(report["applied"])
            self.assertTrue(report["error"])
            self.assertEqual(self.suite.read_bytes(), data)
        report, = self.cli("--apply", code=2)
        self.assertIn("KeywordNotFound", report["error"])
        self.assertEqual(self.suite.read_bytes(), data)
        payload["files"] = {second.name: [dict(row, range=[2, 4, 2, 9])]}
        path.write_text(json.dumps(payload))
        first, other = self.cli(second.name, *DIAG, "--apply", code=2)
        self.assertFalse(first["applied"])
        self.assertTrue(other["applied"])
        self.assertEqual(self.suite.read_bytes(), data)

    def test_utf16_and_no_project_execution(self):
        code = "from pathlib import Path\nPath('executed').touch()\n"
        for name in ("variables.py", "local.py", "robotcode.py"):
            (self.root / name).write_text(code)
        name = "First 😀"
        self.source.write_text(SOURCE.replace("First", name), encoding="utf8")
        text = HEADER + "Library    local.py\r\nVariables    variables.py\r\n" + BODY.replace("First", name)
        self.suite.write_bytes(text.encode())
        self.diagnostics(5)
        path = self.root / DIAG[-1]
        payload = json.loads(path.read_text())
        row = payload["files"][self.suite.name][0]
        for end, status in [(11, 1), (12, 0)]:
            row["range"][-1] = end
            path.write_text(json.dumps(payload))
            self.cli(*DIAG, "--missing", "--apply", code=status)
            self.assertFalse((self.root / "executed").exists())
            if status:
                self.assertEqual(self.suite.read_bytes(), text.encode())
        self.assertIn(b"Resource    a.resource", self.suite.read_bytes())

    def test_server_uses_cli_decisions_and_latest_buffer(self):
        extra = self.root / "extra.resource"
        extra.write_text(SOURCE + "Second\n    No Operation\n")
        common = self.root / "common.resource"
        common.write_text("*** Keywords ***\nShared\n    No Operation\n")
        text = HEADER + "Resource    common.resource\r\nLibrary    String\r\n" + BODY + "    Second\r\n"
        self.suite.write_bytes(text.encode())
        ranges = [[5, 4, 5, 9], [6, 4, 6, 10]]
        def diagnostics():
            rows = [dict(source="robotcode", code="KeywordNotFound", range=span) for span in ranges]
            stamp = Project(self.root).request({"method": "status"})["stamp"]
            (self.root / DIAG[-1]).write_text(json.dumps({"stamp": stamp, "files": {self.suite.name: rows}}))

        diagnostics()
        requests, expected = [], []
        base = dict(root=str(self.root), excluded=[], protocol=1, method="batch",
                    target=self.suite.name, ranges=ranges, broken=[])
        candidate = Project(self.root).request(base)["groups"][0]["items"][0]
        for variant in ("all", "missing", "broken", "unused"):
            options = [] if variant == "all" else ["--" + variant]
            choices = {}
            if variant in ("missing", "all"):
                choices = {"first": candidate["id"]}
                options.extend(["--choose", "First=a.resource"])
            result, = self.cli(*DIAG, *options, code=int(variant == "broken"))
            expected.append(result["proposal"])
            requests.append(dict(base, variant=variant, choices=choices))
        self.assertIn("a.resource", expected[0]["groups"][1]["reason"])
        self.assertIn("2/2", expected[0]["groups"][0]["items"][1]["detail"])
        # The public diagnostic still refers to First. A dirty dependency now provides it.
        requests.append(dict(base, variant="missing", buffers={common.name: SOURCE}))
        payload = b"".join(json.dumps(dict(req, id=i, revision=i)).encode() + b"\n"
                           for i, req in enumerate(requests, 1))
        process = subprocess.run([sys.executable, "-I", "-m", "robotclaude.server"],
                                 input=payload, cwd=self.root, capture_output=True, check=True, timeout=15)
        hello, *responses = map(json.loads, process.stdout.splitlines())
        self.assertEqual(hello["protocol"], 1)
        for i, proposal in enumerate(expected):
            self.assertEqual(responses[i]["result"], proposal)
        self.assertNotEqual(common.read_text(), SOURCE)
        self.assertEqual(self.suite.read_bytes(), text.encode())
        common.write_text(SOURCE)
        diagnostics()
        saved, = self.cli(*DIAG, "--missing", code=1)
        buffered = responses[-1]["result"]
        self.assertNotIn("edit", buffered)
        self.assertFalse(buffered["groups"][0]["items"])
        self.assertEqual(dict(buffered, stamp=saved["proposal"]["stamp"]), saved["proposal"])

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
