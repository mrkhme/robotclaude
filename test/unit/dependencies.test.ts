import { expect, test, vi } from "vitest";
import {
  mkdtempSync,
  readFileSync,
  unlinkSync,
  rmSync,
  symlinkSync,
  linkSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { registerDependencies } from "../../src/dependencies";
import { diagram, type Snapshot } from "../../src/diagram";
const m = vi.hoisted(() => {
  const folder = { uri: { fsPath: "" } };
  return {
    commands: { registerCommand: vi.fn() },
    Uri: { file: (fsPath: string) => ({ fsPath }) },
    workspace: {
      isTrusted: true,
      textDocuments: [],
      workspaceFolders: [folder],
      getWorkspaceFolder: vi.fn(() => folder),
      getConfiguration: vi.fn(),
    },
    window: {
      showWarningMessage: vi.fn(),
      showTextDocument: vi.fn(),
      showWorkspaceFolderPick: vi.fn(),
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
  const markdown = diagram(graph);
  expect(markdown).not.toMatch(/\nclick|https:|<script|%%/);
  expect(markdown).not.toContain("onbereikbaar");
  expect(markdown).toContain("stroke-dasharray");
  expect(markdown).toContain("geen gebruik");
  expect(markdown.match(/\x60\x60\x60/g)).toHaveLength(2);
});
test("projectkeuze, actualiteit, links en bestaande uitvoer", async () => {
  const root = mkdtempSync(join(tmpdir(), "rc-graph-"));
  const other = { uri: { fsPath: join(root, "other") } };
  const folder = m.workspace.workspaceFolders[0];
  folder.uri.fsPath = root;
  m.workspace.workspaceFolders.push(other);
  m.window.showWorkspaceFolderPick.mockResolvedValue(folder);
  let directory = "";
  m.workspace.getConfiguration.mockReturnValue({
    get: (key: string) =>
      key.startsWith("dependencyGraph") ? directory : false,
  });
  const core = {};
  const result = {
    ...graph,
    stamp: "a",
    core,
    generation: 1,
    catalog: { generation: 1, process: core },
  };
  const query = vi.fn(async () => result);
  registerDependencies({ subscriptions: [] } as never, { query } as never);
  const run = m.commands.registerCommand.mock.calls[0][1];
  const file = join(root, "dependency-graph.md");
  try {
    for (directory of [
      "../out",
      "C:\\tmp",
      "/absolute",
      "folder/..",
      "a:stream",
      "NUL",
    ]) {
      expect(await run()).toBeUndefined();
    }
    directory = "";
    query
      .mockResolvedValueOnce(result)
      .mockResolvedValueOnce({ ...result, stamp: "b" });
    expect(await run()).toBeUndefined();
    expect(existsSync(file)).toBe(false);
    const first = await run();
    expect(m.window.showWorkspaceFolderPick).toHaveBeenCalled();
    expect(query).toHaveBeenCalledWith(folder, {
      method: "graph",
      usage: false,
    });
    expect(first).toContain("A.robot");
    expect(readFileSync(file, "utf8")).toBe(first);
    result.nodes = result.nodes.slice(0, 3);
    expect(await run(folder.uri)).not.toBe(first);
    const copy = join(root, "copy.md");
    linkSync(file, copy);
    result.suites = 3;
    expect(await run()).toBeUndefined();
    unlinkSync(copy);
    writeFileSync(file, first + "eigen tekst");
    expect(await run()).toBeUndefined();
    expect(readFileSync(file, "utf8")).toBe(first + "eigen tekst");
    symlinkSync(root, join(root, "link"), "junction");
    directory = "link/nested";
    expect(await run()).toBeUndefined();
    expect(existsSync(join(root, "nested"))).toBe(false);
    expect(m.window.showWarningMessage).toHaveBeenCalled();
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
