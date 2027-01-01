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

    def test_inline_and_multiline(self):
        inline = IMPORT.rstrip() + "    " + KEEP
        self.suite.write_text(HEAD + inline + LIB + BODY)
        result = self.project.request(self.req)
        self.assertTrue(result["proof"]["ready"])
        self.assertEqual([i["text"] for i in result["items"]], [LIB.strip()])
        self.suite.write_text(HEAD + IMPORT + "Library    Browser\n# comment\n...    arg\n" + BODY)
        first, second = self.project.request(self.req)["items"]
        self.assertNotIn("continued", first)
        self.assertTrue(second["continued"])

    def test_independent_proof(self):
        self.suite.write_text(HEAD + IMPORT + BODY)
        (self.root / "other.robot").write_text(BODY + "    Run Keyword    ${name}\n")
        self.assertTrue(self.project.request(self.req)["proof"]["ready"])
        (self.root / "entry.resource").write_text(HEAD + IMPORT + "*** Keywords ***\nStart\n    Log    hi\n")
        entry = dict(self.req, target="entry.resource")
        self.assertTrue(self.project.request(entry)["proof"]["ready"])
        (self.root / "other.robot").write_text(BODY + "    Import Resource    ${path}\n")
        self.assertNotIn("proof", self.project.request(entry))
        (self.root / "other.robot").write_bytes(b"\xff")
        self.assertNotIn("proof", self.project.request(self.req))

    def test_session_still_used_by_suite(self):
        session = self.root / "session.resource"
        idle = HEAD + IMPORT + "*** Keywords ***\nStart Session\n    Log    started\n"
        session.write_text(idle + "    First\n")
        suite = HEAD + "Resource    session.resource\n" + BODY + "    Start Session\n"
        self.suite.write_text(suite + "    First\n")
        req = dict(self.req, target=session.name)
        self.assertEqual(self.project.request(req)["proof"]["used"], [IMPORT.strip()])
        req["buffers"] = {session.name: idle}
        self.assertFalse(self.project.request(req)["items"])
        req["buffers"][self.suite.name] = suite
        unused, = self.project.request(req)["items"]
        self.assertEqual(unused["text"], IMPORT.strip())
        self.assertNotIn("reason", unused)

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

    def test_immediate_offline_library(self):
        line = "Library    Browser"
        start = HEAD + line + "\n*** Test Cases ***\nExample\n"
        self.suite.write_text(start)
        def read(tail, mode="immediate"):
            return self.project.request(dict(self.req, automatic=mode,
                                             buffers={self.suite.name: start + tail}))
        used = read("    New Browser\n")
        self.assertEqual(used["proof"]["used"], [line])
        self.assertFalse(read("    New Page\n")["items"])
        for tail in ("", "    No Operation\n"):
            after = read(tail)
            self.assertEqual(after["proof"]["context"], used["proof"]["context"])
            self.assertNotIn("reason", after["items"][0])
        self.assertNotIn("proof", read("    New Br\n"))
        self.assertNotIn("proof", read("    No Operation\n", True))
        (self.root / "Browser.py").touch()
        self.assertNotIn("proof", read("    New Browser\n"))

    def test_automatic_proposal(self):
        self.suite.write_text(HEAD + IMPORT + LIB + BODY + "    First\n")
        req = dict(self.req, automatic="immediate")
        prior = self.project.request(req)["proof"]
        req["buffers"] = {self.suite.name: HEAD + IMPORT + LIB + BODY}
        self.assertEqual(self.project.request(req)["removals"], [])
        req["prior"] = prior
        removed, = self.project.request(req)["removals"]
        self.assertEqual(removed["text"], IMPORT.strip())
        self.source.write_text(self.source.read_text() + "\n")
        self.assertEqual(self.project.request(req)["removals"], [])
        self.assertEqual(len(self.project.request(dict(req, automatic=True))["removals"]), 2)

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
