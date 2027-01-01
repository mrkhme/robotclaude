import { test, expect, vi } from "vitest";
import type { ExtensionContext } from "vscode";
import { status, isMissing } from "../../src/status";
import { activate } from "../../src/extension";

const range = {
  start: { line: 2, character: 4 },
  end: { line: 2, character: 8 },
};
const diagnostic = { source: "robotcode", code: "KeywordNotFound", range };

test("alleen een actuele, exacte keywordcel", () => {
  for (const code of [diagnostic.code, { value: diagnostic.code }])
    expect(isMissing({ ...diagnostic, code }, "a", "a", range)).toBe(true);
  for (const change of [
    { source: "other" },
    { code: "ArgumentError" },
    { code: { value: 1 } },
    { code: undefined },
    { range: { ...range, end: { line: 2, character: 9 } } },
  ])
    expect(isMissing({ ...diagnostic, ...change }, "a", "a", range)).toBe(
      false,
    );
  expect(isMissing(diagnostic, "a", "b", range)).toBe(false);
});

test("status onderscheidt beschikbaarheid en waargenomen analyse", () => {
  expect(status("1")).toContain("RobotCode ontbreekt");
  const rc = { version: "2.9.0", active: true, observed: false };
  expect(status("1", rc)).toContain("nog niet bevestigd");
  expect(status("1", { ...rc, active: false })).toContain("inactief");
  expect(status("1", { ...rc, observed: true })).toContain(
    "analyse waargenomen",
  );
  expect(status("1", { ...rc, version: "3" })).toContain("3 (onbeproefd)");
});

const mock = vi.hoisted(() => {
  const listeners = new Set<(event: { uris: string[] }) => void>();
  const changes = new Set<() => void>();
  const getDiagnostics = vi.fn();
  const registerCommand = vi.fn(() => ({ dispose: vi.fn() }));
  return { listeners, changes, getDiagnostics, registerCommand };
});
vi.mock("vscode", () => ({
  extensions: {
    getExtension: () => ({ packageJSON: { version: "2.9.0" }, isActive: true }),
    onDidChange(listener: () => void) {
      mock.changes.add(listener);
      return { dispose: () => mock.changes.delete(listener) };
    },
  },
  languages: {
    getDiagnostics: mock.getDiagnostics,
    onDidChangeDiagnostics(listener: (event: { uris: string[] }) => void) {
      mock.listeners.add(listener);
      return { dispose: () => mock.listeners.delete(listener) };
    },
  },
  commands: { registerCommand: mock.registerCommand },
  window: { showInformationMessage: vi.fn() },
}));

test("herhaald activeren leest bestaande meldingen en luistert eenmaal per wijziging", async () => {
  for (let i = 0; i < 3; i++) {
    const context = {
      extension: { packageJSON: { version: "1" } },
      subscriptions: [],
    } as unknown as ExtensionContext;
    mock.getDiagnostics.mockReturnValueOnce(i ? [] : [["a", [diagnostic]]]);
    activate(context);
    const command = mock.registerCommand.mock.lastCall as unknown as [
      string,
      () => string,
    ];
    expect(await command[1]()).toContain(
      i ? "nog niet bevestigd" : "waargenomen",
    );
    expect(mock.changes.size).toBe(1);
    expect(mock.listeners.size).toBe(1);
    mock.getDiagnostics.mockClear().mockReturnValue([diagnostic]);
    for (const fn of mock.listeners) fn({ uris: ["a"] });
    expect(mock.getDiagnostics).toHaveBeenCalledTimes(i ? 1 : 0);
    expect(await command[1]()).toContain("waargenomen");
    for (const listener of context.subscriptions) listener.dispose();
    expect(mock.listeners.size + mock.changes.size).toBe(0);
  }
});
vi.mock("../../src/bridge", () => ({
  bridge: () => ({ status: async () => "Kern" }),
}));
vi.mock("../../src/fixes", () => ({ registerFixes: vi.fn() }));
vi.mock("../../src/repair", () => ({ registerRepair: vi.fn() }));
vi.mock("../../src/fixAll", () => ({ registerFixAll: vi.fn() }));
vi.mock("../../src/completion", () => ({ registerCompletion: vi.fn() }));
vi.mock("../../src/review", () => ({ registerReview: vi.fn() }));
