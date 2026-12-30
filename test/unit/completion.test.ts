import { expect, test } from "vitest";
import { prefix } from "../../src/prefix";
import { plan } from "../../src/plan";

const suite = "*** Test Cases ***\nCase\n";

test.each(["Test Cases", "Tasks", "Keywords"])(
  "%s accepteert alleen het einde van de prefix, ook vóór argumenten",
  (section) => {
    const before = "    ${resultaat} =    ";
    const name = "Append To";
    const end = before.length + name.length;
    const row = before + name + "    ${items}    appel    # uitleg";
    const text = `*** ${section} ***\r\nNaam\r\n${row}`;
    for (let character = 0; character <= row.length + 1; character++) {
      expect(prefix(text, 2, character)).toEqual(
        character === end ? { start: before.length, end, name } : undefined,
      );
    }
  },
);

test.each([
  "*** Settings ***\n    Library    Coll",
  "*** Variables ***\n    ${x}    Log In",
  "*** Keywords ***\nLog In",
  "*** Settings ***\nTest Template    Login\n" + suite + "    Log In",
  suite + "    [Template]    Login\n    Log In",
  suite + "    ",
  suite + "    ${result}=    ",
  suite + "    # Log In",
  suite + "    | Log In |",
  suite + "    [Setup]    Log In",
  suite + "    Log    Log In",
  suite + "    Log In ${role}",
  suite + "    Log In ",
  suite + "    Given Log In",
  suite + "    Run Keyword    Log In",
  suite + "    IF    Log In",
])("geen prefix aan het einde van %j", (text) => {
  const lines = text.split("\n");
  expect(prefix(text, lines.length - 1, lines.at(-1)!.length)).toBeUndefined();
});

for (const settings of [
  "",
  "*** Settings ***\nResource    ../resources/session.resource\n\n",
]) {
  test.each([
    [
      "Resource",
      "resources/auth.resource",
      "../resources/auth.resource",
      "Log In As",
      "Log In As Customer",
      "",
    ],
    [
      "Library",
      "Collections",
      "Collections",
      "Append To",
      "Append To List",
      "    ${items}    appel",
    ],
  ] as const)(
    "%s met " +
      (settings ? "bestaande" : "nieuwe") +
      " Settings geeft twee gescheiden wijzigingen",
    (kind, path, label, typed, full, args) => {
      const head = settings + suite + "    ";
      const text = head + typed + args;
      const range = prefix(
        text,
        head.split("\n").length - 1,
        4 + typed.length,
      )!;
      const edit = plan(text, "tests/demo.robot", { kind, path })!;
      const start = head.length - 4 + range.start;
      const end = head.length - 4 + range.end;
      expect(edit.offset).toBeLessThan(start);
      const result =
        text.slice(0, edit.offset) +
        edit.text +
        text.slice(edit.offset, start) +
        full +
        text.slice(end);
      const expected =
        (settings ? settings.trimEnd() : "*** Settings ***") +
        "\n" +
        kind +
        "    " +
        label;
      expect(result).toBe(expected + "\n\n" + suite + "    " + full + args);
    },
  );
}
