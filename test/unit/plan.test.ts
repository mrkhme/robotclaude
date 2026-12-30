import { expect, test } from "vitest";
import { plan } from "../../src/plan";

const target = "tests/login.robot";
const auth = { kind: "Resource", path: "resources/auth.resource" } as const;
const collections = { kind: "Library", path: "Collections" } as const;
const body = "*** Test Cases ***\nLogin\n    Log In As Customer";

function apply(text: string, source: Parameters<typeof plan>[2] = auth) {
  const edit = plan(text, target, source);
  if (!edit) throw Error("Geen importplan");
  return text.slice(0, edit.offset) + edit.text + text.slice(edit.offset);
}

test.each([
  [
    "tests/login.robot",
    "resources/auth.resource",
    "../resources/auth.resource",
  ],
  [
    "tests\\api\\login.robot",
    "shared files\\auth.resource",
    "../../shared files/auth.resource",
  ],
  ["login.robot", "auth.resource", "auth.resource"],
  ["keywords/base.resource", "keywords/auth.resource", "auth.resource"],
])("relatief vanuit %s", (file, path, label) => {
  expect(plan(body, file, { ...auth, path })?.label).toBe(label);
});

test.each([
  "../auth.resource",
  "/auth.resource",
  "C:\\auth.resource",
  "bad  cell.resource",
  "tab\tcell.resource",
  "\nmalformed.resource",
  "name|${var}.resource",
  "@{dynamic}.resource",
  " leading.resource",
  "#comment.resource",
  "auth.resource/../auth.resource",
  "https://url/auth.resource",
])("weigert %s", (path) => {
  expect(plan(body, target, { ...auth, path })).toBeUndefined();
});

for (const eol of ["\n", "\r\n"]) {
  const convert = (text: string) => text.replaceAll("\n", eol);
  test(
    "behoud vervolgtekst, scheiding en commentaar " + JSON.stringify(eol),
    () => {
      const start =
        "*** SETTINGS ***\nLibrary  MyLibrary    arg\n# comment\n...    another    # inline\nVariables   data.py\n...   file.txt";
      const tail = "\n# bewaar\nDocumentation    Example\n\n" + body + "\n";
      expect(apply(convert(start + tail))).toBe(
        convert(start + "\nResource   ../resources/auth.resource" + tail),
      );
    },
  );
  test.each(["", "\n"])(
    "behoud BOM, kop en laatste newline %j " + JSON.stringify(eol),
    (newline) => {
      for (const head of ["", "\uFEFF", "\n# one\n\n", "\uFEFF# header\n\n"]) {
        const text = convert(head + body + newline);
        const expected = convert(
          head +
            "*** Settings ***\nLibrary    Collections\n\n" +
            body +
            newline,
        );
        expect(apply(text, collections)).toBe(expected);
        expect(plan(expected, target, collections)).toBeUndefined();
      }
    },
  );
}

test("na de sectiekop zonder imports en vier spaties bij tabs", () => {
  const tail = "\nDocumentation    Example\n...    more\n" + body;
  for (const head of [
    "*** Settings ***",
    "*** Settings ***\nLibrary\tBuiltIn",
  ]) {
    expect(apply(head + tail)).toBe(
      head + "\nResource    ../resources/auth.resource" + tail,
    );
  }
});

test("laatste regel zonder regeleinde", () => {
  const text = body + "\n\n*** Settings ***\nResource  data.resource";
  expect(apply(text, collections)).toBe(text + "\nLibrary  Collections");
});

test.each([
  "*** Settings ***\n*** Setting ***",
  "*** Settings ***\n...    orphan",
  "*** Settings ***\nLibrary Broken",
  "*** Settings ***\nResource    ../resources/./auth.resource",
  "*** Settings ***\nResource    ${DYNAMIC}",
  "*** Instellingen ***",
  "| *** Settings *** |",
  "*** Settings **",
  "not a header",
  "*** Settings ***\r\n# mixed",
])("onzekere of dubbele import %s", (head) => {
  expect(plan(head + "\n" + body, target, auth)).toBeUndefined();
});

test("library zonder alias, constructor of JSON-pad", () => {
  for (const path of [
    "catalog/Collections.json",
    "Collections    argument",
    "Collections\n",
  ]) {
    expect(plan(body, target, { ...collections, path })).toBeUndefined();
  }
  expect(
    plan(
      "*** Settings ***\nLibrary    Collections    AS    List\n" + body,
      target,
      collections,
    ),
  ).toBeUndefined();
});
