import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { parse } from "../../src/source";

test("statische definities en locaties komen overeen met Robot Framework", () => {
  const resources = [
    ...["auth", "admin"].map((name) =>
      readFileSync(`examples/demo/resources/${name}.resource`, "utf8"),
    ),
    `*** Comments ***
Geen Keyword
*** Keywords ***
# Overgeslagen
Eigen_Naam
    No Operation
Verborgen
    [Tags]    voorbeeld
    ...    robot:private
    No Operation
Zoek \${naam}
    No Operation
`,
  ];
  const reference = JSON.parse(
    execFileSync(
      ".venv/Scripts/python.exe",
      [
        "-c",
        `
import sys, json
from robot.running import ResourceFile
print(json.dumps([[[k.name, k.lineno - 1, k.private]
                   for k in ResourceFile.from_string(text).keywords if not k.embedded]
                  for text in json.load(sys.stdin)]))
`,
      ],
      { input: JSON.stringify(resources), encoding: "utf8" },
    ),
  );
  const actual = resources.map((text) =>
    parse(text).keywords.map((k) => [k.name, k.line, !!k.private]),
  );
  expect(actual).toEqual(reference);
  expect(
    actual.flat().filter(([name]) => name === "Reset Account"),
  ).toHaveLength(2);
  expect(actual[2]).toEqual([
    ["Eigen_Naam", 4, false],
    ["Verborgen", 6, true],
  ]);
});

test("BOM, commentaar, relatieve paden en aliassen", () => {
  const result = parse(
    "\uFEFF*** Settings ***\r\nResource    ../my resources/a.resource    # tekst\r\nLibrary    Collections    AS    C\r\nLibrary    String\r\n...    WITH NAME    S\r\n*** Test Cases ***\r\nResource    Niet",
  );
  expect(result).toEqual({
    keywords: [],
    resources: ["../my resources/a.resource"],
    libraries: ["Collections", "String"],
  });
});

test.each([
  "Resource    ${ROOT}/a.resource",
  "Library    ${module}",
  "Library    Collections    AS    ${alias}",
  "Resource",
  "Library    Collections    AS    C\nLibrary    String    AS    C",
])("onzekere import %s", (row) => {
  expect(parse("*** Settings ***\n" + row).unsafe).toBeTruthy();
});

test("private sectietags en onzekere definities", () => {
  expect(
    parse(
      "*** Settings ***\nKeyword Tags    robot:private\n*** Keywords ***\nA\n    No Operation\nB    iets\n    Log    X",
    ).keywords,
  ).toEqual([{ name: "A", line: 3, private: true }]);
});
