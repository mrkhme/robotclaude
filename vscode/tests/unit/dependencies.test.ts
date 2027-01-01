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
import { createHash } from "node:crypto";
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
function reply(name: string) {
  const body = "flowchart LR\n" + name + "\n";
  return (
    "<!-- RobotClaude " +
    createHash("sha256").update(body).digest("hex") +
    " -->\n" +
    body
  );
}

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
    markdown: reply("A.robot"),
    errors: [],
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
    query.mockResolvedValueOnce({ ...result, markdown: "beschadigd" });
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
    result.markdown = reply("B.robot");
    expect(await run(folder.uri)).not.toBe(first);
    const copy = join(root, "copy.md");
    linkSync(file, copy);
    result.markdown = reply("C.robot");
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
