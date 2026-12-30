import { expect, test } from "vitest";
import { cell } from "../../src/cell";

const suite = "*** Test Cases ***\nCase\n";

test.each(["Test Cases", "Tasks", "Keywords"])("aanroep in %s", (section) => {
  const text = `\uFEFF*** ${section} ***\r\nNaam\r\n    Log In As Customer    arg    # uitleg`;
  expect(cell(text, 2)).toEqual({
    start: 4,
    end: 22,
    name: "Log In As Customer",
  });
  expect(cell(text, 1)).toBeUndefined();
});

test.each(["${x}=", "${resultaat} =", "@{lijst}=", "&{dict}="])(
  "enkele toekenning %s",
  (assignment) => {
    const before = "  " + assignment + "   ";
    const row = before + "Append To    ${items}    value";
    expect(cell(suite + row, 2)).toEqual({
      start: before.length,
      end: before.length + 9,
      name: "Append To",
    });
  },
);

test.each([
  "",
  "   ",
  "Log In As Customer",
  " Log In",
  "    # Log In",
  "    [Setup]    Log In",
  "    [Arguments]    ${user}",
  "    ...    Log In",
  "    | Log In |",
  "| | Log In |",
  "\tLog In",
  "    ${name}    arg",
  "    Login ${user}",
  "    ${x}    ${y}=    Log In",
  "    ${x}=    ",
  "    Given Log In",
  "    Run Keyword If    True    Log In",
  "    BuiltIn.Run_Keyword    Log In",
  "    FOR    ${x}    IN    Log In",
  "    IF    ${x}    Log In",
  "    ELSE IF    ${x}",
  "    RETURN    Log In",
  "    END",
  "    GROUP    Naam",
])("geen statische aanroep in %j", (row) =>
  expect(cell(suite + row, 2)).toBeUndefined(),
);

test("alleen de keywordcel, nooit het argument", () => {
  expect(cell(suite + "    Log    Log In As Customer", 2)).toEqual({
    start: 4,
    end: 7,
    name: "Log",
  });
});

test("templates voor en na cursor en in andere test", () => {
  const call = "    Log In";
  const template = "    [Template]    Login";
  expect(
    cell("*** Settings ***\nTest Template    Login\n" + suite + call, 4),
  ).toBeUndefined();
  expect(cell(suite + template + "\n" + call, 3)).toBeUndefined();
  expect(cell(suite + call + "\n" + template, 2)).toBeUndefined();
  expect(cell(suite + template + "\nOther\n" + call, 4)?.name).toBe("Log In");
});

test("ongeldige regel, ontbrekende naam of verkeerde sectie", () => {
  for (const line of [-1, 0, 3])
    expect(cell(suite + "    Log In", line)).toBeUndefined();
  expect(cell("*** Test Cases ***\n    Log In", 1)).toBeUndefined();
  for (const section of ["Settings", "Variables", "Comments", "Testgevallen"])
    expect(cell(`*** ${section} ***\nCase\n    Log In`, 2)).toBeUndefined();
});
