import { test, vi, expect } from "vitest";
import type * as v from "vscode";
import { registerFixAll } from "../../src/fixAll";
import { Catalog } from "../../src/catalog";
const m = vi.hoisted(() => ({
  register: vi.fn(),
  preview: vi.fn(),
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
vi.mock("../../src/preview", () => ({ preview: m.preview }));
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
    activeTextEditor: { document: m.doc },
    showTextDocument: async () => ({ edit: m.edit }),
    showInformationMessage: vi.fn(),
  },
}));
test("blokkeer gewijzigde diagnose, doel, alleen-lezen en ontbrekende RobotCode", async () => {
  const catalog = new Catalog(
    async () => "*** Keywords ***\nMissing\n    No Operation",
  );
  await catalog.update("m.resource");
  const lookup = async () => ({
    ...catalog.query("t.robot", m.doc.getText(), ""),
    target: "t.robot",
    catalog,
    generation: catalog.generation,
  });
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
    m.preview.mockImplementationOnce(async () => {
      change();
      return true;
    });
    expect(await invoke()).toBe(false);
  }
  expect(m.preview).toHaveBeenCalledTimes(4);
  expect(m.edit).not.toHaveBeenCalled();
});
