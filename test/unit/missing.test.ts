import { expect, test } from "vitest";
import { missingCalls } from "../../src/status";
import { Catalog } from "../../src/catalog";
test("ontbrekende aanroepen in documentvolgorde met regelnummers", () => {
  const names = ["Log In", "log_in", "Unknown", "Given Example", "Ignored"];
  const text =
    "*** Test Cases ***\nExample\n" + names.map((n) => "    " + n).join("\n");
  const d = names.map((n, i) => ({
    source: i === 4 ? "other" : "robotcode",
    code: { value: "KeywordNotFound" },
    range: {
      start: { line: i + 2, character: 4 },
      end: { line: i + 2, character: 4 + n.length },
    },
  }));
  const result = missingCalls(text, [...d.reverse(), d[4]]);
  expect(result.calls).toEqual([
    { name: "Log In", lines: [3, 4] },
    { name: "Unknown", lines: [5] },
  ]);
  expect(result.skipped).toEqual(["Niet ondersteund · regel 6"]);
});
test("alleen de actuele projectcatalogus", async () => {
  const a = new Catalog(async () => "*** Keywords ***\nA");
  const b = new Catalog(async () => "*** Keywords ***\nB");
  const pending = a.update("a.resource");
  expect(a.sources("x.robot")).toBeUndefined();
  await pending;
  await b.update("b.resource");
  expect(a.sources("x.robot")?.map((s) => s.path)).toEqual(["a.resource"]);
  expect(b.sources("../x.robot")).toBeUndefined();
});
