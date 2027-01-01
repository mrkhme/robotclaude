import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


class SourceCliTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix="Bronnen ü ")
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.suite = self.root / "tests" / "é.robot"
        self.suite.parent.mkdir()
        self.target = "tests/é.robot"
        self.body = "*** Test Cases ***\r\nExample\r\n    Log In As"
        self.suite.write_bytes(self.body.encode())
        for filename in ("auth", "admin"):
            (self.root / f"{filename}.resource").write_bytes(
                b"*** Keywords ***\nLog In As Customer\n    No Operation\n"
            )

    def invoke(self, *args, code=0, error=False):
        def snapshot():
            return {p: p.read_bytes() for p in self.root.rglob("*") if p.is_file()}

        before = snapshot()
        exe = Path(sys.executable).with_name("robotclaude.exe")
        proc = subprocess.run([exe, *args, "--root", self.root], cwd=self.root.parent,
                              capture_output=True, timeout=10)
        self.assertEqual(before, snapshot())
        self.assertEqual(proc.returncode, code, proc)
        if error:
            self.assertFalse(proc.stdout)
            self.assertTrue(proc.stderr)
            self.assertNotIn(b"Traceback", proc.stderr)
        else:
            self.assertFalse(proc.stderr)
            return json.loads(proc.stdout)

    def test_protocol(self):
        requests = [
            (("status",), dict(method="status")),
            (("catalog", r"tests\é.robot"), dict(method="catalog", target=self.target)),
            (("suggest", self.target, "3", "14"),
             dict(method="completion", target=self.target, line=2, character=13)),
            (("references", "Open_Brow"), dict(method="references", prefix="Open_Brow")),
        ]
        payload = b"".join(
            json.dumps(dict(req, root=str(self.root), excluded=[], id=i, protocol=1, revision=4)).encode() + b"\n"
            for i, (_, req) in enumerate(requests, 1)
        )
        process = subprocess.run([sys.executable, "-I", "-m", "robotclaude.server"], input=payload,
                                 cwd=self.root, capture_output=True, check=True, timeout=10)
        hello, *replies = map(json.loads, process.stdout.splitlines())
        self.assertEqual(hello["protocol"], 1)
        self.assertEqual(len(replies), len(requests))
        for i, (args, _) in enumerate(requests, 1):
            self.assertEqual(replies[i-1], dict(protocol=1, id=i, revision=4, result=self.invoke(*args)))
        status, catalog, suggest, refs = (r["result"] for r in replies)
        self.assertEqual(status["origin"], "standaard")
        self.assertEqual(len(status["stamp"]), 64)
        self.assertEqual(status["stamp"], catalog["stamp"])
        self.assertIn("Collections", {i["path"] for i in catalog["items"]})
        self.assertEqual([i["module"] for i in refs["hits"]], ["Browser", "SeleniumLibrary"])
        self.assertEqual(suggest["call"], dict(name="Log In As", start=4, end=13))
        self.assertEqual([i["edit"]["label"] for i in suggest["items"]],
                         ["../admin.resource", "../auth.resource"])
        self.assertIn("\r\n", suggest["items"][0]["edit"]["text"])

    def test_scope_and_cursor(self):
        self.assertEqual(self.invoke("suggest", self.target, "3", "10")["items"], [])
        (self.root / "wrapper.resource").write_bytes(b"*** Settings ***\nResource    auth.resource\n")
        self.suite.write_bytes(("*** Settings ***\r\nResource    ../wrapper.resource\r\n" + self.body).encode())
        result = self.invoke("suggest", self.target, "5", "14")
        self.assertEqual(result["items"], [])
        self.assertIn("Al zichtbaar: Log In As Customer", result["reasons"])
        self.suite.write_bytes(self.body.replace("Log In As", "New Brow").encode())
        hit, = self.invoke("suggest", self.target, "3", "13")["items"]
        self.assertEqual(hit["reference"]["module"], "Browser")

    def test_incomplete_and_invalid(self):
        for args in (("suggest", self.target, "0", "14"), ("catalog", "../é.robot"),
                     ("catalog", "missing.robot"), ("suggest", self.target, "3")):
            self.invoke(*args, code=2, error=True)
        info = self.invoke("status", "--interpreter", str(self.root / "absent.exe"))
        self.assertIn("onbekend", info["notes"][0])
        (self.root / "pyproject.toml").write_bytes(b"[[")
        broken = self.invoke("catalog", self.target, code=2)
        self.assertEqual(broken["errors"][0]["code"], "config")
        self.assertTrue(broken["items"])
