import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from unittest import TestCase

from robotclaude.domain import Project

HEAD = "*** Settings ***\n"
KEEP = "# robotclaude.unusedImports.autoRemove: off\n"
IMPORT = "Resource    a.resource\n"
LIB = "Library    Collections\n"
BODY = "*** Test Cases ***\nCase\n    No Operation\n"


class Removal(TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.project = Project(self.root)
        self.source = self.root / "a.resource"
        self.source.write_text("*** Keywords ***\nFirst\n    No Operation\nSecond\n    No Operation\n")
        self.suite = self.root / "suite.robot"
        self.req = dict(method="review", automatic=True, target=self.suite.name)

    def test_exempt(self):
        for previous, count in ((KEEP, 1), ("  "+KEEP.rstrip()+"  \n", 1), (KEEP+"\n",2),
                                (KEEP+"# gewoon\n",2), ("# gewoon\n",2)):
            self.suite.write_text(HEAD+previous+IMPORT+LIB+BODY)
            findings = self.project.check()["findings"]
            self.assertEqual(len(findings), count)
            self.assertEqual(findings[-1]["import"], "Library Collections")
        text = HEAD+KEEP+IMPORT+BODY
        self.suite.write_text(text)
        graph = self.project.request(dict(method="graph",usage=True))
        self.assertNotIn("usage",graph["edges"][0])
        self.assertFalse(any(n.get("reach") for n in graph["nodes"]))
        for args in ([], ["--format","json"]):
            result = subprocess.run([sys.executable,"-I","-m","robotclaude.cli","check","imports",str(self.root),*args],
                                    capture_output=True,check=True)
            if args:
                self.assertEqual(json.loads(result.stdout),self.project.check())
            self.assertNotIn(b"a.resource", result.stdout)
        self.assertEqual(self.suite.read_text(),text)
        self.source.unlink()
        self.assertFalse(self.project.check()["complete"])
        self.assertFalse(self.project.check()["findings"])

    def test_moved_and_broken(self):
        folder = self.root / "n1"
        folder.mkdir()
        entry = folder / "session.resource"
        text = HEAD+"Resource    ../a.resource\n*** Keywords ***\nStart Session\n    First\n"
        entry.write_text(text)
        self.suite.write_text(HEAD+"Resource    session.resource\n"+BODY)
        for child in ("", HEAD+"Resource    missing.resource\n"):
            self.source.write_text(child+"*** Keywords ***\nFirst\n    No Operation\n")
            report = self.project.check()
            self.assertFalse(report["complete"])
            self.assertEqual({i["path"] for i in report["findings"]},
                             {"suite.robot","a.resource"} if child else {"suite.robot"})
            graph = self.project.request(dict(method="graph",usage=True))
            edge = next(e for e in graph["edges"] if e["from"] == "n1/session.resource")
            self.assertNotIn("usage",edge)
        entry.write_text(text.replace("    First","    Log    First"))
        self.assertTrue(any(f["kind"] == "unknown" and f["path"] == "n1/session.resource"
                            for f in self.project.check()["findings"]))

    def test_ambiguous_broken_branch(self):
        (self.root/"b.resource").write_text(self.source.read_text())
        self.suite.write_text(HEAD+IMPORT+"Resource    b.resource\nResource    absent.resource\n"+BODY+"    First\n")
        findings = self.project.check()["findings"]
        self.assertEqual(len(findings),3)
        self.assertTrue(all(i["kind"]=="unknown" for i in findings))

    def test_proof(self):
        self.suite.write_text(HEAD+IMPORT+BODY)
        def read(tail):
            return self.project.request(dict(self.req,buffers={"suite.robot":HEAD+IMPORT+BODY+tail}))
        for tail in ("    First\n    Second\n","    First\n"):
            r=read(tail)
            self.assertEqual(r["proof"]["used"], [IMPORT.strip()])
            self.assertFalse(r["items"])
        self.assertEqual(read("")["proof"]["used"], [])
        for tail in ("    Fir\n","    Run Keyword    ${unknown}\n","    IF    True\n"):
            self.assertNotIn("proof",read(tail))
        (self.root/"other.resource").write_text(self.source.read_text())
        r=self.project.request(dict(self.req,buffers={"suite.robot":HEAD+IMPORT+"Resource    other.resource\n"+BODY+"    First\n"}))
        self.assertNotIn("proof",r)
        (self.root/"middle.resource").write_text(HEAD+IMPORT)
        r=self.project.request(dict(self.req,buffers={"suite.robot":HEAD+"Resource    middle.resource\n"+BODY+"    First\n"}))
        self.assertEqual(r["proof"]["used"], ["Resource    middle.resource"])
        self.assertFalse(r["items"])
