import { test, expect } from "vitest";
import type { Source } from "../../src/source";
import { search } from "../../src/search";

const target = "tests/login.robot";
function resource(
  path: string,
  name = "Log In As Customer",
  resources: string[] = [],
): Source {
  return {
    path,
    kind: "Resource",
    revision: 7,
    keywords: [{ name, line: 5 }],
    resources,
    libraries: [],
  };
}
const a = resource("res/a.resource");
const b = resource("res/b.resource");
const library: Source = { ...resource("Collections"), kind: "Library" };
const settings = (...rows: string[]) =>
  ["*** Settings ***", ...rows].join("\n");

test.each([
  ["log_in_as_customer", false, 1],
  ["LOG  IN asCUSTOMER", false, 1],
  ["log in", false, 0],
  ["log_in", true, 1],
  ["log_in_as_costumer", false, 0],
])("zoek %s (prefix %s)", (query, prefix, count) => {
  const { items } = search([a], target, "", query, prefix);
  expect(items).toHaveLength(count);
  if (count)
    expect(items[0]).toMatchObject({
      normalized: "loginascustomer",
      name: "Log In As Customer",
      line: 5,
      revision: 7,
    });
});

test("stabiel op naam, soort en pad met onafhankelijke ID's", () => {
  const sources = [
    b,
    library,
    a,
    resource("z.resource", "Log In As Customer Again"),
  ];
  const find = () =>
    search(sources, target, "", "log in as customer", true).items;
  const items = find();
  expect(items.map((i) => i.path)).toEqual([
    "Collections",
    a.path,
    b.path,
    "z.resource",
  ]);
  expect(new Set(items.map((i) => i.id)).size).toBe(4);
  sources.reverse();
  expect(find()).toEqual(items);
});

test.each([
  "*** Keywords ***\nlog_in_as_customer\n    No Operation",
  settings("Resource    ../res/a.resource", "Resource    ../res/./a.resource"),
  settings("Resource    ../res/middle.resource"),
  settings("Library    Collections    AS    Alias"),
  settings("Library    Collections    WITH NAME    Alias"),
])("eigen of al zichtbare naam via %s", (text) => {
  const middle = resource("res/middle.resource", "Middle", ["a.resource"]);
  expect(
    search([a, b, middle, library], target, text, "log", true).items,
  ).toEqual([]);
});

test("onzeker pad blokkeert import", () => {
  for (const path of [
    "${DIR}/a.resource",
    "../absent.resource",
    "../../../outside.resource",
  ]) {
    const result = search(
      [a],
      target,
      settings("Resource    " + path),
      "log",
      true,
    );
    expect(result.items).toEqual([]);
    expect(result.reasons.length).toBeGreaterThan(0);
  }
});

test("zelfverwijzing, terugpad, cyclus en onbekende afhankelijkheid blijven geïsoleerd", () => {
  const sources = [
    a,
    resource("goal.resource"),
    resource("return.resource", "Log Return", ["goal.resource"]),
    resource("one.resource", "Log One", ["two.resource"]),
    resource("two.resource", "Log Two", ["one.resource"]),
    resource("bad.resource", "Log Bad", ["missing.resource"]),
  ];
  const result = search(sources, "goal.resource", "", "log", true);
  expect(result.items.map((i) => i.path)).toEqual([a.path]);
  expect(result.reasons.join()).toMatch(/Terugpad/);
  expect(result.reasons.join()).toMatch(/Cyclus/);
});

test("private en conflicterende bronnen zijn uitgesloten", () => {
  const hidden = resource("hidden.resource");
  hidden.keywords[0].private = true;
  expect(search([a, a, hidden], target, "", "log", true).items).toEqual([]);
});
test("dubbele definitie binnen één bron heeft geen eenduidige locatie", () => {
  const duplicate = resource("duplicate.resource");
  duplicate.keywords.push({ name: "log_in_as_customer", line: 10 });
  expect(search([duplicate], target, "", "log", true).items).toEqual([]);
});

test("begrens een extreem diepe afhankelijkheidsketen", () => {
  const sources = Array.from({ length: 1000 }, (_, i) =>
    resource(i + ".resource", "Test " + i, [i + 1 + ".resource"]),
  );
  const result = search(sources, target, "", "Test 0", false);
  expect(result.items).toEqual([]);
  expect(result.reasons.join()).toContain("Te diepe");
});
