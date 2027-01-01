import { test, vi, expect } from "vitest";
import type * as v from "vscode";
import { registerFixAll } from "../../src/fixAll";
const m = vi.hoisted(() => ({
  register: vi.fn(),
  stat: vi.fn(),
  getDiagnostics: vi.fn(),
  getExtension: vi.fn(),
  edit: vi.fn(),
  doc: {
    uri: { scheme: "file" },
    version: 1,
    getText: () => "*** Test Cases ***\nTest\n    Missing",
    positionAt: () => 0,
  },
}));
vi.mock("vscode", () => ({
  languages: {
    match: () => 1,
    getDiagnostics: m.getDiagnostics,
    registerCodeActionsProvider: vi.fn(),
  },
  CodeActionKind: { QuickFix: "quickfix" },
  FilePermission: { Readonly: 1 },
  extensions: { getExtension: m.getExtension },
  workspace: { fs: { stat: m.stat, isWritableFileSystem: () => true } },
  commands: { registerCommand: m.register },
  window: {
    activeTextEditor: { document: m.doc, edit: m.edit },
    showTextDocument: async () => ({ edit: m.edit }),
    showInformationMessage: vi.fn(),
  },
}));
test("blokkeer gewijzigde diagnose, doel, alleen-lezen en ontbrekende RobotCode", async () => {
  const catalog = { generation: 1 };
  const response = {
    catalog,
    generation: 1,
    groups: [],
    pending: [],
    skipped: [],
    rows: [],
    options: [],
    reasons: [],
    edit: { offset: 0, text: "Resource    m.resource\n" },
  };
  const lookup = vi.fn().mockResolvedValue(response);
  registerFixAll(
    { subscriptions: [] } as unknown as v.ExtensionContext,
    lookup,
  );
  const invoke = m.register.mock.calls[0][1];
  m.getDiagnostics.mockReturnValue([
    {
      source: "robotcode",
      code: "KeywordNotFound",
      range: {
        start: { line: 2, character: 4 },
        end: { line: 2, character: 11 },
      },
    },
  ]);
  m.getExtension.mockReturnValue({ isActive: true });
  m.stat.mockResolvedValue({});
  for (const change of [
    () => m.getDiagnostics.mockReturnValueOnce([]),
    () => m.doc.version++,
    () => m.stat.mockResolvedValueOnce({ permissions: 1 }),
    () => m.getExtension.mockReturnValueOnce(undefined),
  ]) {
    lookup.mockResolvedValueOnce(response).mockImplementationOnce(async () => {
      change();
      return response;
    });
    expect(await invoke()).toBe(false);
  }
  expect(lookup).toHaveBeenCalledTimes(8);
  for (const [index, variant] of [
    "missing",
    "broken",
    "unused",
    "all",
  ].entries()) {
    lookup.mockResolvedValueOnce(response).mockResolvedValueOnce(undefined);
    expect(await m.register.mock.calls[index][1]()).toBe(false);
    expect(lookup.mock.calls.at(-1)?.[1]).toMatchObject({
      method: "batch",
      variant,
      refresh: true,
    });
  }
  expect(m.edit).not.toHaveBeenCalled();
});
