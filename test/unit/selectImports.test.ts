import { test, expect, vi, beforeEach } from "vitest";
import { selectImports } from "../../src/selectImports";
const pick = vi.hoisted(() => vi.fn());
vi.mock("vscode", () => ({
  window: { showQuickPick: pick },
  QuickPickItemKind: { Separator: -1 },
}));
beforeEach(() => {
  pick.mockReset();
});
const names = Array.from({ length: 20 }, (_, i) => "Action " + i);
function run(count: number, conflicts = false) {
  const choices = new Map<string, string | null>();
  const groups = names.slice(0, conflicts ? 2 : 20).map((name, i) => ({
    name,
    normalized: name,
    lines: [i + 3],
    reason: i >= count ? "Geen bron" : undefined,
    items:
      i >= count
        ? []
        : (conflicts ? ["a", "b"] : ["a"]).map((id) => ({
            kind: "Resource" as const,
            id,
            path: id + ".resource",
            normalized: name,
            name,
            line: i,
            revision: 1,
          })),
  }));
  return selectImports(
    async () => ({
      groups,
      skipped: [],
      edit: groups.some((g) => g.items.length && choices.get(g.name) !== null)
        ? {
            offset: 0,
            label: "a.resource",
            text: "*** Settings ***\nResource    a.resource\n\n",
          }
        : undefined,
    }),
    choices,
    [],
  );
}
test("geen keuze bij nul of volledige dekking", async () => {
  expect((await run(0))?.edit).toBeUndefined();
  expect((await run(20))?.edit?.text).toContain("a.resource");
  expect(pick).not.toHaveBeenCalled();
});
test("18 van 20, regelnummers, deselecteren en Escape", async () => {
  pick.mockImplementationOnce((rows) =>
    rows.filter((r: { picked: boolean }) => r.picked),
  );
  expect((await run(18))?.edit?.text).toContain("a.resource");
  expect(
    pick.mock.calls[0][0].slice(-2).map((r: { label: string }) => r.label),
  ).toEqual([
    expect.stringContaining("Action 18 · regel 21"),
    expect.stringContaining("Action 19 · regel 22"),
  ]);
  pick.mockResolvedValueOnce([]);
  expect((await run(18))?.edit).toBeUndefined();
  expect(await run(18)).toBeUndefined();
});
test("terug en bronkeuzes herzien", async () => {
  for (const i of [0, 3, 1, 1]) pick.mockImplementationOnce((rows) => rows[i]);
  pick.mockImplementationOnce((rows) => rows);
  for (const i of [0, 0]) pick.mockImplementationOnce((rows) => rows[i]);
  pick.mockImplementationOnce((rows) => rows.slice(0, 2));
  expect((await run(2, true))?.edit?.text).toBe(
    "*** Settings ***\nResource    a.resource\n\n",
  );
});
