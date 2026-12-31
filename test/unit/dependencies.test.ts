import { expect, test, vi } from "vitest";
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { registerDependencies } from "../../src/dependencies";
import { diagram, type Snapshot } from "../../src/diagram";
const m = vi.hoisted(() => {
  const folder = { uri: "demo" };
  const webview = {
    asWebviewUri: String,
    onDidReceiveMessage: vi.fn(),
    postMessage: vi.fn(),
  };
  return {
    webview,
    commands: { registerCommand: vi.fn() },
    Uri: { joinPath: (...parts: string[]) => parts.join("/") },
    ViewColumn: {},
    workspace: {
      isTrusted: true,
      getWorkspaceFolder: () => folder,
      workspaceFolders: [folder],
      textDocuments: [],
      getConfiguration: () => ({ get: () => true }),
      openTextDocument: vi.fn(() => ({
        lineCount: 8,
        lineAt: (i: number) => ({ range: i }),
      })),
    },
    window: {
      showSaveDialog: vi.fn(),
      showWarningMessage: vi.fn(),
      showTextDocument: vi.fn(),
      createWebviewPanel: () => ({ webview, onDidDispose: vi.fn() }),
    },
  };
});
vi.mock("vscode", () => m);
const graph: Snapshot = {
  suites: 1,
  errors: [],
  nodes: [
    { id: "A.robot", kind: "suite", label: "A.robot" },
    { id: "Common.resource", kind: "resource", label: "Common.resource" },
    { id: "lib:Collections", kind: "library", label: "Collections" },
    {
      id: "Other",
      kind: "resource",
      label:
        '"]\nclick n1 "https://example.org"\n%%{init}\n<script>\x60\x60\x60',
      reach: "unreachable",
    },
  ],
  edges: [
    {
      from: "A.robot",
      to: "Common.resource",
      line: 1,
      cycle: false,
      detail: "",
    },
    {
      from: "Common.resource",
      to: "lib:Collections",
      line: 4,
      cycle: false,
      detail: "",
      usage: "no_usage_found",
    },
  ],
};
test("labels blijven data en markeringen behouden hun betekenis", () => {
  const { markdown } = diagram(graph);
  expect(markdown).not.toMatch(/\nclick|https:|<script|%%/);
  expect(markdown).toContain("onbereikbaar");
  expect(markdown).toContain("geen gebruik");
  expect(markdown.match(/\x60\x60\x60/g)).toHaveLength(2);
});
test("alleen actuele weergave exporteren en navigeren", async () => {
  const dir = mkdtempSync(join(tmpdir(), "rc-diagram-"));
  const file = join(dir, "graph.md");
  const core: { failure?: Error } = {};
  const result = {
    ...graph,
    stamp: "abc",
    core,
    generation: 1,
    catalog: { generation: 1, process: core },
  };
  const query = vi.fn(async () => result);
  registerDependencies(
    { extensionUri: "ext", subscriptions: [] } as never,
    { query, onChange: vi.fn() } as never,
  );
  await m.commands.registerCommand.mock.calls[0][1]();
  const receive = m.webview.onDidReceiveMessage.mock.calls[0][0];
  const latest = () => m.webview.postMessage.mock.lastCall?.[0];
  const send = (action: string, index?: number, text?: string) =>
    receive({ action, index, text, sequence: latest()?.sequence ?? 0 });
  await send("ready");
  await send("open", 999);
  await send("unknown");
  expect(m.workspace.openTextDocument).not.toHaveBeenCalled();
  await send("open", 1);
  expect(m.window.showTextDocument.mock.lastCall?.[1].selection).toBe(4);
  await send("mark", 1);
  expect(latest().source).toContain("stroke:#1683ce");
  await send("reset");
  await send("filter", 0, ".");
  await send("export");
  expect(m.window.showSaveDialog).toHaveBeenCalledOnce();
  await send("reset");
  const dest = { fsPath: file, path: file, scheme: "file" };
  m.window.showSaveDialog.mockResolvedValue(dest);
  await send("export");
  const original = readFileSync(file, "utf8");
  expect(original).toContain("Collections");
  await send("filter", 0, "Common");
  await send("export");
  expect(readFileSync(file, "utf8")).toBe(original);
  m.window.showWarningMessage.mockResolvedValue("Overschrijven");
  await send("export");
  expect(readFileSync(file, "utf8")).not.toContain("Collections");
  await send("reset");
  core.failure = Error("stop");
  await send("export");
  await send("open", 0);
  expect(m.workspace.openTextDocument).toHaveBeenCalledOnce();
  expect(readFileSync(file, "utf8")).not.toContain("Collections");
  unlinkSync(file);
  rmdirSync(dir);
});
