import * as manifest from "../../package.json";
import { expect, test, vi } from "vitest";
import {
  mkdirSync,
  readdirSync,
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
  const folder = { uri: { scheme: "file", fsPath: "" } };
  return {
    commands: { registerCommand: vi.fn() },
    Uri: { file: (fsPath: string) => ({ fsPath }) },
    workspace: {
      isTrusted: true,
      textDocuments: [] as { isDirty: boolean; uri: { fsPath: string } }[],
      workspaceFolders: [folder],
      getWorkspaceFolder: vi.fn(() => folder),
      getConfiguration: vi.fn(),
    },
    window: {
      showWarningMessage: vi.fn(),
      showTextDocument: vi.fn(),
      showQuickPick: vi.fn(),
    },
  };
});
vi.mock("vscode", () => m);
function reply(name: string, mmd = false, id = "a".repeat(64)) {
  const body = "flowchart LR\n" + name + "\n";
  return (
    (mmd ? "%% RobotClaude " : "<!-- RobotClaude ") +
    id +
    " " +
    createHash("sha256").update(body).digest("hex") +
    (mmd ? "\n" : " -->\n") +
    body
  );
}

test("projectkeuze, actualiteit, links en bestaande uitvoer", async () => {
  const root = mkdtempSync(join(tmpdir(), "rc-graph-"));
  const other = { uri: { scheme: "file", fsPath: join(root, "other") } };
  const folder = m.workspace.workspaceFolders[0];
  folder.uri.fsPath = root;
  m.workspace.workspaceFolders.push(other);
  m.window.showQuickPick.mockImplementation((items) => items[0]);
  let dated = false,
    mmd = false;
  let directory = "";
  m.workspace.getConfiguration.mockReturnValue({
    get: (key: string, fallback: unknown) =>
      key.endsWith("outputDirectory")
        ? directory
        : key.endsWith("outputFormat") && mmd
          ? "MMD"
          : key.endsWith("timestamp")
            ? dated
            : key === "unusedImports.enabled"
              ? false
              : fallback,
  });
  const core = {};
  const result = {
    identity: "a".repeat(64),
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
  const file = join(root, "project-files-depth-all.md");
  const command = (id: string) =>
    m.commands.registerCommand.mock.calls.find(([key]) => key === id)![1];
  expect(m.commands.registerCommand).toHaveBeenCalledTimes(16);
  expect(await run()).toBeUndefined();
  expect(m.window.showWarningMessage).toHaveBeenCalledWith(
    "Open a file in the project you want to generate a dependency graph for.",
  );
  m.workspace.workspaceFolders.pop();
  m.window.showQuickPick.mockResolvedValueOnce(undefined);
  await run();
  m.window.showQuickPick
    .mockResolvedValueOnce({ value: "files" })
    .mockResolvedValueOnce(undefined);
  await run();
  expect(query).not.toHaveBeenCalled();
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
    expect(m.window.showQuickPick).toHaveBeenCalled();
    expect(query).toHaveBeenCalledWith(
      folder,
      expect.objectContaining({
        method: "graph",
        usage: false,
        level: "files",
        depth: -1,
      }),
    );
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
    directory = "graphs/new";
    mmd = true;
    result.markdown = reply("C", true);
    m.workspace.workspaceFolders.push(other);
    m.workspace.getWorkspaceFolder.mockReturnValue(other);
    const selected = { fsPath: join(other.uri.fsPath, "tests", "Login.robot") };
    const generate = () => command("robotclaude.graph.keywords.2")(selected);
    const out = join(
      other.uri.fsPath,
      directory,
      "tests-login-keywords-depth-2.mmd",
    );
    expect(await generate()).toBeUndefined();
    mkdirSync(other.uri.fsPath);
    expect(await generate()).toBe(result.markdown);
    expect(query).toHaveBeenLastCalledWith(
      other,
      expect.objectContaining({
        starts: ["tests/Login.robot"],
        level: "keywords",
        depth: 2,
        format: "mmd",
      }),
    );
    m.workspace.textDocuments.push({ isDirty: true, uri: { fsPath: out } });
    expect(await generate()).toBeUndefined();
    m.workspace.textDocuments.pop();
    writeFileSync(out, reply("other", true, "b".repeat(64)));
    expect(await generate()).toBe(result.markdown);
    expect(readFileSync(out, "utf8")).toContain("other");
    writeFileSync(out, "manual");
    expect(await generate()).toBeUndefined();
    expect(readFileSync(out, "utf8")).toBe("manual");
    dated = true;
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 0, 1, 11, 22, 33));
    await generate();
    await generate();
    expect(
      readdirSync(join(other.uri.fsPath, directory)).filter((f) =>
        f.startsWith("2027-01-01_112233-"),
      ),
    ).toHaveLength(2);
  } finally {
    vi.useRealTimers();
    rmSync(root, { recursive: true, force: true });
  }
});

test("Explorer en editor delen drie submenu's met vijf dieptes", () => {
  const { menus, commands } = manifest.contributes;
  const root = "robotclaude.graph";
  expect(menus["explorer/context"][0].submenu).toBe(root);
  expect(menus["robotclaude.imports"].at(-1)?.submenu).toBe(root);
  expect(menus[root].map((item) => item.submenu)).toEqual(
    ["folders", "files", "keywords"].map((level) => root + "." + level),
  );
  for (const key of [
    "robotclaude.graph.files",
    "robotclaude.graph.folders",
    "robotclaude.graph.keywords",
  ] as const) {
    expect(menus[key].map((item) => item.command)).toEqual(
      ["all", "0", "1", "2", "3"].map((depth) => key + "." + depth),
    );
    for (const { command } of menus[key]) {
      expect(menus.commandPalette).toContainEqual({ command, when: "false" });
      expect(commands.find((c) => c.command === command)?.enablement).toBe(
        command.endsWith(".0") ? "explorerResourceIsFolder" : undefined,
      );
    }
  }
});
