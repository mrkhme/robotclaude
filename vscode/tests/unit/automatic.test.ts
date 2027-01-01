import { test, expect, vi } from "vitest";
import { registerAutomatic } from "../../src/review";
const m = vi.hoisted(() => ({
  folder: { uri: { scheme: "file" } },
  other: { uri: { scheme: "file" } },
  save: vi.fn(),
  query: vi.fn(),
  mode: "onManualSave",
}));
vi.mock("../../src/bridge", () => ({ relativeName: () => "test.robot" }));
vi.mock("../../src/fixes", () => ({ selector: [], writable: () => true }));
vi.mock("vscode", () => ({
  languages: { match: () => 1 },
  window: { onDidChangeActiveTextEditor: vi.fn() },
  workspace: {
    isTrusted: true,
    getWorkspaceFolder: (u: { folder: unknown }) => u.folder,
    getConfiguration: (_: string, uri: unknown) => ({
      get: (k: string) =>
        k.endsWith("enabled") ? uri === m.folder.uri : m.mode,
    }),
    onDidChangeConfiguration: vi.fn(),
    onDidChangeWorkspaceFolders: vi.fn(),
    onDidChangeTextDocument: vi.fn(),
    onWillSaveTextDocument: m.save,
  },
  TextDocumentSaveReason: { Manual: 1 },
  Disposable: class {},
  TextEdit: { delete: () => ({}) },
}));
test("mapisolatie, timeout en intrekken tijdens opslag", async () => {
  vi.useFakeTimers();
  try {
    registerAutomatic(
      { subscriptions: [] } as never,
      { query: m.query } as never,
    );
    const save = m.save.mock.calls[0][0],
      waitUntil = vi.fn();
    const doc = {
      uri: { folder: m.other, scheme: "file" },
      version: 1,
      lineCount: 1,
      lineAt: () => ({ text: "Library    Collections" }),
    };
    const event = { document: doc, reason: 1, waitUntil };
    save(event);
    expect(waitUntil).not.toHaveBeenCalled();
    doc.uri.folder = m.folder;
    const result = {
      proof: { context: "ok", used: [] },
      stamp: "ok",
      catalog: { generation: 1 },
      generation: 1,
      errors: [],
      removals: [
        { file: "test.robot", line: 0, text: "Library    Collections" },
      ],
    };
    m.query
      .mockImplementationOnce(
        () => new Promise((resolve) => setTimeout(() => resolve(result), 1300)),
      )
      .mockResolvedValue(result);
    save(event);
    expect(waitUntil).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(1001);
    expect(await waitUntil.mock.calls[0][0]).toEqual([]);
    await vi.advanceTimersByTimeAsync(500);
    save(event);
    m.mode = "off";
    expect(await waitUntil.mock.calls[1][0]).toEqual([]);
    m.mode = "onManualSave";
    save(event);
    expect(await waitUntil.mock.calls[2][0]).toHaveLength(1);
  } finally {
    vi.useRealTimers();
  }
});
