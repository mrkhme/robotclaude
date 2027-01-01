import unittest

from robotclaude.graph import graph
from robotclaude.sources import Keyword, Source


BROWSER = Source("Browser", "Library", keywords=[
    Keyword(name, -1) for name in ("New Browser", "Zoom", "Click", "Scroll", "Fill", "Delete", "Add")
])


def labels(settings, body, resources=None, limit=5, **options):
    files = {"test.robot": "*** Settings ***\n" + settings + "\n*** Test Cases ***\nTest\n" + body,
             **(resources or {})}
    req = {"level": "keywords", "maxKeywordsPerEdge": limit, **options}
    result = graph(files, [BROWSER], [], req)
    return [edge.get("keywords") for edge in result["edges"]]


class KeywordTests(unittest.TestCase):
    def test_static_sites_and_order(self):
        body = """    New Browser
    NEWBROWSER
    new_browser
    ${b}=    New Browser
    FOR    ${i}    IN RANGE    10
        New Browser
    END
    Zoom
    Click
    Scroll
    Fill
    Delete
    Add
    Log    New Browser
    Run Keyword    New Browser
    ${dynamic}
    # New Browser"""
        self.assertEqual(labels("Library    Browser", body), [
            ["New Browser (5)", "Add", "Click", "Delete", "Fill", "+ 2 andere keywords"]
        ])
        self.assertEqual(labels("Library    Browser", body, limit=2),
                         [["New Browser (5)", "Add", "+ 5 andere keywords"]])

    def test_aliases_disambiguate_two_imports(self):
        self.assertEqual(labels("Library    Browser    AS    A\nLibrary    Browser    WITH NAME    B",
                                "    a.Click\n    B.Add\n    Click\n    Browser.Zoom"),
                         [["Click"], ["Add"]])

    def test_indirect_competitor_and_direct_resource(self):
        resources = {"mid.resource": "*** Settings ***\nResource    leaf.resource\n"
                                     "*** Keywords ***\nStart Here\n    Click",
                     "leaf.resource": "*** Keywords ***\nClick\n    No Operation\nOther\n    No Operation"}
        self.assertEqual(labels("Library    Browser\nResource    mid.resource",
                                "    Other\n    Start Here\n    mid.Start_Here\n    Click\n    Browser.Click",
                                resources), [["Click"], ["Click"], ["Start Here (2)"]])
        self.assertEqual(labels("Library    Browser\nResource    mid.resource", "    Click",
                                resources, excludeResources=["*.resource"]), [None])

    def test_local_name_and_unknown_library(self):
        self.assertEqual(labels("Library    Browser", "    Add\n*** Keywords ***\nAdd\n    No Operation"),
                         [None])
        self.assertEqual(labels("Library    Browser\nLibrary    Unknown",
                                "    Click\n    Browser.Zoom"), [["Zoom"], None])

    def test_fixture_calls_and_cycle(self):
        resources = {"a.resource": "*** Settings ***\nResource    b.resource\n"
                                   "*** Keywords ***\nStart Here\n    No Operation",
                     "b.resource": "*** Settings ***\nResource    a.resource"}
        self.assertEqual(labels("Resource    a.resource\nTest Setup    Start Here",
                                "    [Teardown]    Start Here\n    No Operation", resources),
                         [None, None, ["Start Here (2)"]])

    def test_invalid_limits(self):
        for limit in (0, -1, True, 1.5, "1", None):
            with self.subTest(limit=limit), self.assertRaises(ValueError):
                labels("Library    Browser", "    New Browser", limit=limit)
