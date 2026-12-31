import { expect, test, vi } from "vitest";
import type * as v from "vscode";
import { registerCompletion } from "../../src/completion";

const mock = vi.hoisted(() => ({
  register: vi.fn(),
  change: vi.fn(),
  command: vi.fn(),
  active: { document: null as unknown },
}));
vi.mock("../../src/fixes", () => ({
  selector: [],
  writable: async () => true,
}));
vi.mock("vscode", () => {
  const subscribe = () => ({ dispose() {} });
  return {
    workspace: {
      createFileSystemWatcher: () => ({
        onDidChange: subscribe,
        onDidCreate: subscribe,
        onDidDelete: subscribe,
      }),
      onDidChangeWorkspaceFolders: subscribe,
      onDidChangeConfiguration: subscribe,
      onDidCloseTextDocument: subscribe,
      onDidChangeTextDocument: mock.change,
      getConfiguration: () => ({ get: () => true }),
    },
    window: { activeTextEditor: mock.active },
    commands: { executeCommand: mock.command },
    languages: { registerCompletionItemProvider: mock.register },
    CompletionItem: class {
      constructor(public label: unknown) {}
    },
    CompletionItemKind: { Function: 1 },
    Range: class {},
    TextEdit: { insert: () => ({}) },
    CompletionList: class {
      constructor(public items: unknown[]) {}
    },
  };
});

test("annulering, snel gewijzigde tekst en nieuwe catalogus verwerpen vertraagde resultaten", async () => {
  let finish!: (value: unknown) => void;
  const lookup = vi.fn(
    () => new Promise<unknown>((resolve) => (finish = resolve)),
  );
  registerCompletion(
    { subscriptions: [] } as unknown as v.ExtensionContext,
    lookup as unknown as Parameters<typeof registerCompletion>[1],
  );
  const provider = mock.register.mock.calls[0][1];
  const doc = {
    version: 1,
    getText: () => "*** Test Cases ***\nExample\n    Log In",
    positionAt: () => ({}),
  };
  const token = { isCancellationRequested: false };
  const catalog = { generation: 1 };
  const result = {
    target: "tests/example.robot",
    generation: 1,
    catalog,
    call: { name: "Log In", start: 4, end: 10 },
    items: [
      {
        edit: { label: "a", text: "a", offset: 0 },
        kind: "Resource",
        path: "resources/auth.resource",
        name: "Log In As Customer",
      },
    ],
  };
  for (const change of ["none", "cancel", "text", "catalog"]) {
    doc.version = 1;
    token.isCancellationRequested = false;
    catalog.generation = 1;
    lookup.mockClear();
    const pending = provider.provideCompletionItems(
      doc,
      { line: 2, character: 10 },
      token,
    );
    await vi.waitFor(() => expect(lookup).toHaveBeenCalledOnce());
    if (change === "cancel") token.isCancellationRequested = true;
    if (change === "text") doc.version++;
    if (change === "catalog") catalog.generation++;
    finish(result);
    const response = await pending;
    if (change === "none") expect(response.items).toHaveLength(1);
    else expect(response).toBeUndefined();
  }
});

test("verder typen sluit de nieuwe lijst niet, wijzigingen aan de invoegcontext wel", async () => {
  const doc = {
    version: 1,
    getText: () => "*** Test Cases ***\nExample\n    Log",
    positionAt: () => ({}),
  };
  mock.active.document = doc;
  const lookup = vi.fn().mockResolvedValue({
    target: "demo.robot",
    generation: 3,
    catalog: { generation: 3 },
    call: { name: "Log", start: 4, end: 7 },
    items: [
      {
        edit: { label: "a", text: "a", offset: 0 },
        kind: "Resource",
        path: "a.resource",
        name: "Login",
      },
    ],
  });
  registerCompletion(
    { subscriptions: [] } as unknown as v.ExtensionContext,
    lookup,
  );
  const provider = mock.register.mock.lastCall![1];
  const change = mock.change.mock.lastCall![0];
  const pos = {
    line: 2,
    character: 7,
    translate: () => ({ line: 2, character: 8 }),
  };
  await provider.provideCompletionItems(doc, pos, {
    isCancellationRequested: false,
  });
  const edit = (same: boolean, text: string) =>
    change({
      document: doc,
      contentChanges: [
        { rangeLength: 0, range: { start: { isEqual: () => same } }, text },
      ],
    });
  edit(true, "i");
  expect(mock.command).not.toHaveBeenCalled();
  edit(false, "*** Settings ***\n");
  expect(mock.command).toHaveBeenCalledWith("hideSuggestWidget");
});
