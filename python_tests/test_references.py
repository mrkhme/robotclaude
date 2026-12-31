import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

from robotclaude import references as ref
from robotclaude.domain import Project
from robotclaude.sources import Keyword, Source


class References(TestCase):
    def test_lookup(self):
        unknown = ("", ())
        items = ref.references("Open_Brow", unknown, [])["hits"]
        self.assertEqual([i["module"] for i in items], ["Browser", "SeleniumLibrary"])
        self.assertEqual(items[0]["status"], "onbekend")
        self.assertTrue(ref.references("GET On Session", unknown, [])["hits"])
        with TemporaryDirectory() as temp:
            result = ref.references("New Browser", (temp, ()), [])
            self.assertEqual(result["hits"][0]["status"], "afwezig")
            env = (temp, (("robotframework-browser", "1.0", "old"),))
            source = Source("Browser", "Library", keywords=[Keyword("Other", 0)])
            self.assertIn("niet bevestigd", ref.references("New Browser", env, [source])["hits"][0]["status"])
            source.keywords.append(Keyword("New Browser", 1))
            self.assertEqual(ref.references("New Browser", env, [source])["hits"][0]["status"],
                             "in lokale catalogus · versie 1.0")

    def test_completion_only(self):
        with TemporaryDirectory() as temp:
            p = Project(temp)
            suite = Path(temp)/"a.robot"
            body = "*** Tasks ***\nExample\n    New Browser"
            suite.write_text(body)
            def complete(text):
                return p.request(dict(method="completion", target="a.robot", line=len(text.splitlines())-1,
                                      character=len(text.splitlines()[-1]), buffers={"a.robot":text}))["items"]
            item, = complete(body[:-3])
            self.assertEqual(item["reference"]["module"], "Browser")
            self.assertIn("Library    Browser",item["edit"]["text"])
            self.assertFalse(complete("*** Settings ***\nLibrary    Browser\n"+body))
            self.assertFalse(complete(body+"    New Brow"))
            self.assertFalse(complete(body+"\n*** Keywords ***\nNew Browser\n    New Brow"))
            self.assertFalse(p.request(dict(method="fix", target="a.robot", line=2, buffers={"a.robot":body}))["items"])
            self.assertEqual(suite.read_text(),body)

    def test_offline_catalog_and_completion(self):
        with TemporaryDirectory() as temp:
            project = Project(temp)
            suite = Path(temp) / "a.robot"
            suite.write_text("*** Tasks ***\nExample\n    No Operation")
            notes = project.request(dict(method="catalog", target=suite.name))["notes"]
            for module, prefix, keyword in [("SSHLibrary", "Open", "Open Connection"),
                                             ("DatabaseLibrary", "Connect To D", "Connect To Database")]:
                self.assertTrue(any(n.startswith(module + " · ") for n in notes))
                body = "*** Tasks ***\nExample\n    " + prefix
                result = project.request(dict(method="completion", target=suite.name, line=2,
                                              character=4+len(prefix), buffers={suite.name: body}))
                hit, = [item for item in result["items"] if item["name"] == keyword]
                self.assertEqual(hit["reference"]["module"], module)
                self.assertIn("Library    " + module, hit["edit"]["text"])

    def test_independent(self):
        read = ref.read
        invalid = json.loads(read("Browser"))
        invalid["version"] = "0"
        for value in (b"{", json.dumps(invalid).encode()):
            with patch.object(ref, "read", side_effect=lambda name: value if name == "Browser" else read(name)):
                with TemporaryDirectory() as temp:
                    project = Project(temp)
                    (Path(temp)/"a.robot").write_text("*** Tasks ***\nExample\n    Append To List")
                    result = project.request(dict(method="references", prefix="Open Browser"))
                    self.assertIn("integriteit", result["issues"][0])
                    self.assertEqual([i["module"] for i in result["hits"]], ["SeleniumLibrary"])
                    fix = project.request(dict(method="fix", target="a.robot", line=2))
                    self.assertEqual(fix["items"][0]["path"], "Collections")
