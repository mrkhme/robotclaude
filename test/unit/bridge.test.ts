import { test, expect, vi } from "vitest";
import { bridge } from "../../src/bridge";
const m = vi.hoisted(() => {
  const folder = { uri: { scheme: "file", fsPath: "C:/demo" } };
  const onDidChange = vi.fn(),
    runtime = vi.fn(),
    request = vi.fn();
  const workspace = {
    isTrusted: false,
    textDocuments: [],
    getWorkspaceFolder: () => folder,
    getConfiguration: () => ({
      get: () => undefined,
      inspect: () => ({ workspaceValue: ["fixture"] }),
    }),
    createFileSystemWatcher: () => ({
      onDidChange,
      onDidCreate: vi.fn(),
      onDidDelete: vi.fn(),
    }),
    onDidChangeTextDocument: vi.fn(),
    onDidCloseTextDocument: vi.fn(),
    onDidOpenTextDocument: vi.fn(),
    onDidChangeWorkspaceFolders: vi.fn(),
    onDidGrantWorkspaceTrust: vi.fn(),
    onDidChangeConfiguration: vi.fn(),
  };
  return { workspace, folder, onDidChange, runtime, request };
});
vi.mock("vscode", () => ({
  workspace: m.workspace,
  commands: { registerCommand: vi.fn() },
  Disposable: class {},
  EventEmitter: class {
    fire = vi.fn();
  },
}));
vi.mock("../../src/runtime", () => ({ runtime: m.runtime }));
vi.mock("../../src/process", () => ({
  CoreProcess: class {
    request = m.request;
    dispose = vi.fn();
  },
}));
test("vertrouwen, runtime, annulering en wijzigingen tijdens analyse", async () => {
  const api = bridge({
    subscriptions: [],
    extension: { packageJSON: { version: "test" } },
  } as never);
  const folder = m.folder as never;
  const graph = { method: "graph" as const, usage: true };
  const convert = { method: "convert" as const };
  for (const req of [graph, convert])
    await expect(api.query(folder, req)).rejects.toThrow("niet vertrouwd");
  expect(m.runtime).not.toHaveBeenCalled();
  m.workspace.isTrusted = true;
  m.runtime.mockRejectedValueOnce(Error("Runtime installeren"));
  await expect(api.query(folder, graph)).rejects.toThrow("Runtime installeren");
  expect(m.request).not.toHaveBeenCalled();
  m.request.mockImplementationOnce(() => {
    m.onDidChange.mock.calls[0][0]({
      path: "/demo/A.robot",
      fsPath: "C:/demo/A.robot",
      scheme: "file",
    });
    return {};
  });
  expect(await api.query(folder, graph)).toBeUndefined();
  m.request.mockImplementationOnce(() => {
    m.workspace.onDidChangeConfiguration.mock.calls[0][0]({
      affectsConfiguration: () => true,
    });
    return {};
  });
  expect(await api.query(folder, graph)).toBeUndefined();
  expect(m.request.mock.lastCall?.[0].libraries).toEqual(["fixture"]);
  const token = { isCancellationRequested: false };
  m.request.mockImplementationOnce(() => {
    token.isCancellationRequested = true;
    return {};
  });
  expect(
    await api.query(folder, convert, undefined, token as never),
  ).toBeUndefined();
  m.request.mockResolvedValue({ stamp: "nieuw" });
  expect(await api.query(folder, graph)).toMatchObject({ stamp: "1-nieuw" });
});
