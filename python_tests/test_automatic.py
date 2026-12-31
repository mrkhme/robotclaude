import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase

from robotclaude.domain import Project
from robotclaude.standard import STANDARD


class Automatic(TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name)
        self.root = self.base / "project"
        self.root.mkdir()
        self.project = Project(self.root)
        self.text = "*** Test Cases ***\nExample\n    Append To List\n    Log\n    Probe Unused"
        (self.root / "demo.robot").write_text(self.text)
        self.req = dict(method="fix", target="demo.robot", line=4)

    def test_default(self):
        self.assertEqual(len(STANDARD["BuiltIn"]), 109)
        self.assertIn("Log", STANDARD["BuiltIn"])
        self.assertIn("Read Until Prompt", STANDARD["Telnet"])
        self.assertFalse(self.project.request(dict(self.req, line=3))["items"])
        result = self.project.request(dict(self.req, line=2))
        self.assertEqual([i["path"] for i in result["items"]], ["Collections"])
        cfg = [{"name": "Collections", "libdoc": "broken.json"}]
        self.assertFalse(self.project.request(dict(self.req, line=2, libraries=cfg))["items"])
        (self.root / "demo.robot").write_text("*** Settings ***\nLibrary    Collections\n"+self.text)
        self.assertEqual(self.project.check()["findings"], [])

    def test_environment(self):
        doc = dict(specversion=4, type="LIBRARY", name="UnusedProbe", inits=[],
                   keywords=[dict(name="Probe Unused", tags=[])])
        for folder in ("first", "second"):
            base = self.base / folder
            site = base / "Lib/site-packages"
            site.mkdir(parents=True)
            (base / "python.exe").touch()
        first = self.base / "first"
        site = first / "Lib/site-packages"
        package = site / "robotframework_probe-1.0.dist-info"
        package.mkdir()
        marker = self.base / "loaded"
        (site / "UnusedProbe.py").write_text(f"open({str(marker)!r}, 'w').close()")
        file = "UnusedProbe.libdoc.json"
        (package / file).write_text(json.dumps(doc))
        req = dict(self.req, interpreter=str(first / "python.exe"))
        old = self.project.request(req)
        self.assertEqual(old["items"][0]["path"], "UnusedProbe")
        self.assertFalse(self.project.request(dict(req, interpreter=str(self.base/"second/python.exe")))["items"])
        self.assertEqual(old, self.project.request(req))
        package = package.rename(site / "robotframework_probe-2.0.dist-info")
        self.assertNotEqual(self.project.request(req)["stamp"], old["stamp"])
        (package / file).write_text("{")
        self.assertFalse(self.project.request(dict(req, refresh=True))["items"])
        doc["inits"] = [dict(args=[dict(required=True)])]
        (package / file).write_text(json.dumps(doc))
        self.assertIn("constructor", str(self.project.request(dict(req, method="status"))["notes"]))
        self.assertFalse(self.project.request(req)["items"])
        (first / "python.exe").unlink()
        self.assertIn("ontbreekt", str(self.project.request(dict(req, method="status"))["notes"]))
        self.assertTrue(self.project.request(dict(req, line=2))["items"])
        self.assertFalse(marker.exists())
        self.assertEqual(list(self.root.iterdir()), [self.root/"demo.robot"])
        self.assertEqual((self.root/"demo.robot").read_text(), self.text)
