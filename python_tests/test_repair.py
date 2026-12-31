from unittest import TestCase

from robotclaude.actions import actions
from robotclaude.catalog import Catalog, resource_source

NAMES = ["Alpha Repair", "Beta Repair", "Gamma Repair", "Delta Repair"]
HEAD = "*** Settings ***\r\nResource    oud.resource    # keep\r\n"
TEXT = HEAD + "*** Test Cases ***\r\nExample\r\n" + "".join("    "+n+"\r\n" for n in NAMES + NAMES[:1])


def source(path, names, head=""):
    return resource_source(path, head+"*** Keywords ***\n"+"".join(n+"\n    No Operation\n" for n in names), 1)


def check(sources, text=TEXT, selected=None):
    req = dict(method="repair", broken=[[1, 12, 1, 24]], selected=selected or {},
               ranges=[[i, 4, i, len(row)] for i, row in enumerate(text.splitlines()) if row.strip() in NAMES])
    return actions(Catalog(sources), "demo.robot", text, req)


class Repairs(TestCase):
    def test_unique_names_indirect_equal_scores(self):
        sources = [source("authentication.resource", NAMES),
                   source("a.resource", [], "*** Settings ***\nResource    authentication.resource\n"),
                   source("old.resource", ["Other"])]
        options = check(sources)["options"]
        self.assertEqual([o["path"] for o in options], ["a.resource", "authentication.resource"])
        self.assertTrue(all("4/4" in o["detail"] and "5, 9" in o["detail"] for o in options))
        self.assertEqual(check(sources, selected={"1": [options[1]["id"]]})["after"],
                         TEXT.replace("oud.resource", "authentication.resource"))
        self.assertFalse(check(sources[-1:])["options"])

    def test_reject_unsafe(self):
        for head in ("*** Variables ***\n", "*** Settings ***\nResource    x.resource\n", "*** Settings ***\nResource    demo.robot\n",
                     "*** Variables ***\n@{x}    unsafe\n","*** Settings ***\nLibrary    Unknown\n"):
            self.assertFalse(check([source("x.resource", NAMES, head)])["options"])
        a = source("x.resource", NAMES)
        self.assertFalse(check([a], TEXT+"    Log    @{missing}\n")["options"])
        self.assertFalse(check([a], TEXT.replace("oud.resource", "x.resource"))["options"])
        b = source("b.resource", NAMES[:1])
        self.assertNotIn("after", check([a,b], selected={"1":["Resource:x.resource","Resource:b.resource"]}))
        c = source("c.resource", NAMES + ["Keep Me"])
        self.assertFalse(check([c], TEXT+"    Keep Me\n")["options"])
