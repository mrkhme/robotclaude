import { test, expect } from "vitest";
import { review } from "../../src/usage";
const leaf = "*** Keywords ***\nLeaf Action\n    No Operation";
const settings = "*** Settings ***\r\n";
const shared = settings + "Resource    leaf.resource\r\nLibrary    Collections";
const libs = [
  {
    kind: "Library" as const,
    path: "Collections",
    revision: 1,
    keywords: [{ name: "Append To List", line: 1 }],
    resources: [],
    libraries: [],
  },
];
function scan(call: string, body = leaf, imports = shared) {
  return review(
    new Map([
      ["leaf.resource", body],
      ["shared.resource", imports],
      [
        "tests/s.robot",
        settings +
          "Resource    ../shared.resource\n*** Test Cases ***\nExample\n    " +
          call,
      ],
    ]),
    libs,
  );
}
test("geen gebruik, exacte regels en CRLF", () => {
  expect(scan("Log    hi").map((f) => [f.line, f.text, f.reason])).toEqual([
    [1, "Resource    leaf.resource", undefined],
    [2, "Library    Collections", undefined],
    [1, "Resource    ../shared.resource", undefined],
  ]);
});
test.each([
  "leaf_action",
  "leaf.Leaf Action",
  "Given Leaf Action",
  "${a}=    Leaf Action",
])("transitief %s", (call) => {
  expect(scan(call).map((f) => f.text)).toEqual(["Library    Collections"]);
});
test("indirecte library", () =>
  expect(scan("Append To List    ${items}    x").map((f) => f.text)).toEqual([
    "Resource    leaf.resource",
  ]));
test("direct en vanuit een tweede resource", () => {
  expect(
    scan(
      "No Operation",
      leaf,
      shared + "\n*** Keywords ***\nOther\n    Leaf Action",
    ).some((f) => f.text.includes("leaf")),
  ).toBe(false);
  expect(
    review(
      new Map([
        [
          "s.robot",
          settings + "Resource    a.resource\nResource    b.resource",
        ],
        ["a.resource", leaf],
        ["b.resource", "*** Keywords ***\nOther\n    Leaf Action"],
      ]),
      [],
    ).some((f) => f.text.includes("a.resource")),
  ).toBe(false);
});
test.each([
  "Run Keyword    Leaf Action",
  "${kw}",
  "[Setup]    ${kw}",
  "IF    1",
  "| Pipe |",
  "...    x",
  "[Template]    X",
])("onzeker %s", (call) => {
  expect(scan(call).filter((f) => f.reason)).toHaveLength(3);
});
test.each([
  "*** Variables ***\n${A}    1",
  settings + "Resource    shared.resource",
  settings + "Resource    unknown.resource",
  settings + "Resource    ${path}",
  settings + "Library    Foo    AS    Bar",
  "*** Keywords ***\nOpen ${x}",
])("blokkeer %s", (body) => {
  expect(
    scan("Log    ok", body).find((f) => f.file === "tests/s.robot")?.reason,
  ).toBeTruthy();
});
test("onvolledige scan", () =>
  expect(
    review(new Map([["x.robot", shared]]), libs, "Onleesbaar")[0].reason,
  ).toBe("Onleesbaar"));

test("onbekende gebruiker van een gedeelde resource", () => {
  const result = review(
    new Map([
      ["a.robot", settings + "Resource    ${DIR}/shared.resource"],
      ["shared.resource", shared],
      ["leaf.resource", leaf],
    ]),
    libs,
  );
  expect(
    result.filter((f) => f.file === "shared.resource" && f.reason),
  ).toHaveLength(2);
});
