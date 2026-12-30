import { expect, test, vi } from "vitest";
import type * as v from "vscode";
import { registerCompletion } from "../../src/completion";

const mock = vi.hoisted(() => ({ register: vi.fn() }));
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
      onDidChangeTextDocument: subscribe,
      getConfiguration: () => ({ get: () => true }),
    },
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
    items: [
      {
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
