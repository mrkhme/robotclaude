from unittest import TestCase

from robotclaude.actions import actions, missing_calls
from robotclaude.catalog import Catalog, parse
from robotclaude.edits import cells, insertion, plan, utf16
from robotclaude.sources import Keyword, Source

TARGET = "tests/login.robot"
AUTH = {"kind": "Resource", "path": "resources/auth.resource"}
COLLECTIONS = {"kind": "Library", "path": "Collections"}
SUITE = "*** Test Cases ***\nCase\n"
BODY = SUITE + "    Log In As Customer"


def insert(text, edit):
    data = text.encode("utf-16-le")
    offset = edit["offset"] * 2
    return data[:offset].decode("utf-16-le") + edit["text"] + data[offset:].decode("utf-16-le")


def proposed(text, item=AUTH, path=TARGET):
    target = parse(path.replace("\\", "/"), text)
    return plan(target, insertion(text, target), [item])


class CellTests(TestCase):
    def test_sections_assignments_and_arguments(self):
        for section in ("Test Cases", "Tasks", "Keywords"):
            text = f"\ufeff*** {section} ***\r\nNaam\r\n    Log In As Customer    arg    # uitleg"
            self.assertEqual(cells(text), {2: {"start": 4, "end": 22, "name": "Log In As Customer"}})
        for assignment in ("${x}=", "${resultaat} =", "@{lijst}=", "&{dict}=", "${😀}="):
            before = "  " + assignment + "   "
            self.assertEqual(cells(SUITE + before + "Append To    ${items}    value"),
                             {2: {"start": utf16(before), "end": utf16(before) + 9, "name": "Append To"}})
        self.assertEqual(cells(SUITE + "    Log    Log In As Customer"), {2: {"start": 4, "end": 7, "name": "Log"}})

    def test_unsupported_rows(self):
        self.assertFalse(cells(SUITE + "\ufeff    Login"))
        for row in ("", "   ", "Log In As Customer", " Log In", "    # Log In", "    [Setup]    Log In",
                    "    [Arguments]    ${user}", "    ...    Log In", "    | Log In |", "| | Log In |",
                    "\tLog In", "    ${name}    arg", "    Login ${user}", "    ${x}    ${y}=    Log In",
                    "    ${x}=    ", "    Given Log In", "    Run Keyword If    True    Log In",
                    "    BuiltIn.Run_Keyword    Log In", "    FOR    ${x}    IN    Log In",
                    "    IF    ${x}    Log In", "    ELSE IF    ${x}", "    RETURN    Log In", "    END",
                    "    GROUP    Naam"):
            self.assertFalse(cells(SUITE + row), row)
        for section in ("Settings", "Variables", "Comments", "Testgevallen"):
            self.assertFalse(cells(f"*** {section} ***\nCase\n    Log In"))
        self.assertFalse(cells("*** Test Cases ***\n    Log In"))

    def test_templates(self):
        call = "    Log In"
        template = "    [Template]    Login"
        self.assertFalse(cells("*** Settings ***\nTest Template    Login\n" + SUITE + call))
        self.assertFalse(cells(SUITE + template + "\n" + call))
        self.assertFalse(cells(SUITE + call + "\n" + template))
        self.assertEqual(cells(SUITE + template + "\nOther\n" + call)[4]["name"], "Log In")

    def test_missing_calls(self):
        names = ["Log In", "log_in", "Unknown", "Given Example"]
        text = SUITE + "\n".join("    " + n for n in names)
        ranges = [[i, 4, i, 4 + len(n)] for i, n in enumerate(names, 2)]
        groups, skipped = missing_calls(cells(text), [*reversed(ranges), ranges[0], [2, 4, 3, 10], [2, 4, 2, 5]])
        self.assertEqual([(g["name"], g["lines"]) for g in groups.values()], [("Log In", [3, 4]), ("Unknown", [5])])
        self.assertEqual(skipped, ["Niet ondersteund · regel 3"] * 2 + ["Niet ondersteund · regel 6"])


class EditTests(TestCase):
    def test_relative_paths(self):
        for file, path, expected in ((TARGET, AUTH["path"], "../resources/auth.resource"),
                                     ("tests\\api\\login.robot", "shared files\\auth.resource", "../../shared files/auth.resource"),
                                     ("login.robot", "auth.resource", "auth.resource"),
                                     ("keywords/base.resource", "keywords/auth.resource", "auth.resource")):
            self.assertEqual(proposed(BODY, dict(AUTH, path=path), file)["label"], expected)
        for path in ("../auth.resource", "/auth.resource", "C:\\auth.resource", "bad  cell.resource",
                     "tab\tcell.resource", "\nmalformed.resource", "name|${var}.resource", "@{dynamic}.resource",
                     " leading.resource", "#comment.resource", "auth.resource/../auth.resource", "https://url/auth.resource"):
            self.assertIsNone(proposed(BODY, dict(AUTH, path=path)))
        for path in ("catalog/Collections.json", "Collections    argument", "Collections\n"):
            self.assertIsNone(proposed(BODY, dict(COLLECTIONS, path=path)))
        self.assertIsNone(proposed("*** Settings ***\nLibrary    Collections    AS    List\n" + BODY, COLLECTIONS))

    def test_bom_format_continuations_and_emoji(self):
        for eol in ("\n", "\r\n"):
            start = ("*** SETTINGS ***\nLibrary  MyLibrary    arg\n# 😀 comment\n...    another    # inline\n"
                     "Variables   data.py\n...   file.txt")
            tail = "\n# bewaar\nDocumentation    Example\n\n" + BODY + "\n"
            text = (start + tail).replace("\n", eol)
            self.assertEqual(insert(text, proposed(text)),
                             (start + "\nResource   ../resources/auth.resource" + tail).replace("\n", eol))
            for newline in ("", "\n"):
                for head in ("", "\ufeff", "\n# one\n\n", "\ufeff# 😀 header\n\n"):
                    text = (head + BODY + newline).replace("\n", eol)
                    expected = (head + "*** Settings ***\nLibrary    Collections\n\n" + BODY + newline).replace("\n", eol)
                    self.assertEqual(insert(text, proposed(text, COLLECTIONS)), expected)
                    self.assertIsNone(proposed(expected, COLLECTIONS))
        tail = "\nDocumentation    Example\n...    more\n" + BODY
        for head in ("*** Settings ***", "*** Settings ***\nLibrary\tBuiltIn"):
            self.assertEqual(insert(head + tail, proposed(head + tail)), head + "\nResource    ../resources/auth.resource" + tail)
        text = BODY + "\n\n*** Settings ***\nResource  data.resource"
        self.assertEqual(insert(text, proposed(text, COLLECTIONS)), text + "\nLibrary  Collections")

    def test_invalid_structure(self):
        for head in ("*** Settings ***\n*** Setting ***", "*** Settings ***\n...    orphan",
                     "*** Settings ***\nLibrary Broken", "*** Settings ***\nResource    ../resources/./auth.resource",
                     "*** Settings ***\nResource    ${DYNAMIC}", "*** Instellingen ***", "| *** Settings *** |",
                     "*** Settings **", "not a header", "*** Settings ***\r\n# mixed"):
            self.assertIsNone(proposed(head + "\n" + BODY), head)

    def test_prefix_and_combined_changes(self):
        catalog = Catalog([Source(AUTH["path"], keywords=[Keyword("Log In As Customer", 1)]),
                           Source("Collections", "Library", keywords=[Keyword("Append To List", -1)]),
                           Source("resources/session.resource")])
        for section in ("Test Cases", "Tasks", "Keywords"):
            before = "    ${resultaat} =    "
            row = before + "Append To    ${items}    appel    # uitleg"
            text = f"*** {section} ***\r\nNaam\r\n{row}"
            for char in range(len(row) + 2):
                answer = actions(catalog, TARGET, text, dict(method="completion", line=2, character=char))
                self.assertEqual(bool(answer["items"]), char == len(before + "Append To"))
        for settings in ("", "*** Settings ***\nResource    ../resources/session.resource\n\n"):
            for label, typed, full, args in (("Resource    ../resources/auth.resource", "Log In As", "Log In As Customer", ""),
                                             ("Library    Collections", "Append To", "Append To List", "    ${items}    appel")):
                head = settings + SUITE + "    "
                text = head + typed + args
                req = dict(method="completion", line=head.count("\n"), character=4 + len(typed))
                answer = actions(catalog, TARGET, text, req)
                item, = answer["items"]
                self.assertEqual(answer["call"]["start"], 4)
                self.assertEqual(item["name"], full)
                self.assertFalse(actions(catalog, TARGET, text, dict(req, method="fix"))["items"])
                expected = (settings.rstrip() or "*** Settings ***") + "\n" + label + "\n\n" + SUITE + "    " + full + args
                self.assertEqual(insert(head + full + args, item["edit"]), expected)
                fixed, = actions(catalog, TARGET, head + full + args, dict(req, method="fix"))["items"]
                self.assertEqual(fixed, item)
