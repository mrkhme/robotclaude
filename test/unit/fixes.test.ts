import { expect, test, vi } from "vitest";
import { registerFixes, selector } from "../../src/fixes";
import type * as v from "vscode";
const mock = vi.hoisted(() => ({
  stat: vi.fn(),
  registerCommand: vi.fn(),
  edit: vi.fn(),
  diagnostics: vi.fn(),
}));
vi.mock("vscode", () => ({
  extensions: { getExtension: () => ({ isActive: true }) },
  workspace: { fs: { stat: mock.stat, isWritableFileSystem: () => true } },
  FilePermission: { Readonly: 1 },
  languages: {
    registerCodeActionsProvider: vi.fn(),
    getDiagnostics: mock.diagnostics,
  },
  commands: { registerCommand: mock.registerCommand },
  window: {
    activeTextEditor: {
      document: {
        uri: { scheme: "file", toString: () => "uri" },
        version: 1,
        getText: () => "*** Test Cases ***\nExample\n    Missing",
      },
      edit: mock.edit,
    },
  },
  Range: class {
    start = { line: 2, character: 4 };
    end = { line: 2, character: 11 };
  },
  CodeAction: class {},
  CodeActionKind: { QuickFix: "quickfix" },
}));
test("alleen lokale Robot-documenten, weigering zonder tweede edit", async () => {
  expect(selector).toEqual(
    ["robot", "resource"].map((ext) => ({
      scheme: "file",
      language: "robotframework",
      pattern: "**/*." + ext,
    })),
  );
  const candidate = {
    id: "a",
    name: "Missing",
    revision: 1,
    path: "a.resource",
    kind: "Resource",
  };
  const lookup = vi.fn().mockResolvedValue({
    target: "t.robot",
    generation: 2,
    catalog: { generation: 2 },
    call: { name: "Missing", start: 4, end: 11 },
    items: [
      {
        ...candidate,
        edit: {
          label: "a.resource",
          offset: 0,
          text: "Resource    a.resource",
        },
      },
    ],
  });
  registerFixes({ subscriptions: [] } as unknown as v.ExtensionContext, lookup);
  const invoke = mock.registerCommand.mock.calls[0][1];
  const choice = {
    uri: "uri",
    line: 2,
    version: 1,
    generation: 2,
    ...candidate,
  };
  const d = {
    source: "robotcode",
    code: "KeywordNotFound",
    range: {
      start: { line: 2, character: 4 },
      end: { line: 2, character: 11 },
    },
  };
  mock.diagnostics.mockReturnValue([d]);
  mock.stat.mockResolvedValue({ permissions: 1 });
  expect(await invoke(choice)).toBe(false);
  mock.stat.mockResolvedValue({});
  mock.diagnostics.mockReturnValueOnce([d]).mockReturnValueOnce([]);
  expect(await invoke(choice)).toBe(false);
  expect(await invoke({ ...choice, generation: 1 })).toBe(false);
  expect(await invoke({ ...choice, revision: 0 })).toBe(false);
  expect(mock.edit).not.toHaveBeenCalled();
  mock.edit.mockResolvedValue(false);
  expect(await invoke(choice)).toBe(false);
  expect(mock.edit).toHaveBeenCalledTimes(1);
});
