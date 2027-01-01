import { expect, test, vi } from "vitest";
import type { ExtensionContext } from "vscode";
import { execFileSync } from "node:child_process";
import * as fs from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import * as manifest from "../../../dist/runtime.json";
import { runtime } from "../../src/runtime";
import { managedPython } from "../../src/runtimeInstall";

const editor = vi.hoisted(() => ({
  workspace: {
    isTrusted: false,
    workspaceFolders: [] as { uri: { scheme: string; fsPath: string } }[],
  },
  window: { showOpenDialog: vi.fn(), showWarningMessage: vi.fn() },
}));
vi.mock("vscode", () => editor);

test("alleen expliciete lokale inrichting, afwijzing, herstel en mislukte upgrade", async () => {
  const temp = await fs.mkdtemp(join(tmpdir(), "Runtime proef ü-"));
  const storage = join(temp, "profiel", "opslag");
  const context = { globalStorageUri: { fsPath: storage } } as ExtensionContext;
  const source = resolve(__dirname, "../../../dist/runtime");
  const uri = (fsPath: string) => ({ scheme: "file", fsPath });
  try {
    await expect(runtime(context, true)).rejects.toThrow("niet-vertrouwde");
    editor.workspace.isTrusted = true;
    editor.workspace.workspaceFolders = [{ uri: uri(temp) }];
    await expect(runtime(context, true)).rejects.toThrow("werkmap");
    expect(editor.window.showOpenDialog).not.toHaveBeenCalled();
    const project = join(temp, "project");
    await fs.mkdir(project);
    editor.workspace.workspaceFolders = [{ uri: uri(project) }];
    await expect(runtime(context)).rejects.toThrow("Runtime installeren");
    editor.window.showOpenDialog.mockResolvedValue([uri(source)]);
    await expect(runtime(context, true)).rejects.toThrow("geannuleerd");
    expect(await fs.readdir(temp)).toEqual(["project"]);

    editor.window.showWarningMessage.mockResolvedValue("Installeren");
    const python = await runtime(context, true);
    expect(await runtime(context)).toBe(python);
    await fs.writeFile(join(project, "robotclaude.py"), "raise RuntimeError()");
    const version = execFileSync(
      python,
      ["-I", "-B", "-c", "import robotclaude; print(robotclaude.__version__)"],
      {
        cwd: project,
        env: { ...process.env, PYTHONPATH: project, PYTHONHOME: project },
        encoding: "utf8",
      },
    );
    expect(version.trim()).toBe(manifest.version);
    await expect(
      managedPython(storage, { ...manifest, version: "0.0.0" }, source),
    ).rejects.toThrow("Onjuiste versie");
    expect(await runtime(context)).toBe(python);
    expect(await fs.readdir(storage)).toHaveLength(2);
    const dir = dirname(python);
    await fs.writeFile(join(dir, "python313._pth"), ".");
    await expect(runtime(context)).rejects.toThrow("SHA-256");
    editor.window.showOpenDialog.mockResolvedValueOnce([uri(dir)]);
    await expect(runtime(context, true)).rejects.toThrow("SHA-256");
    const repaired = await runtime(context, true);
    expect(repaired).not.toBe(python);
    expect(await runtime(context)).toBe(repaired);
    await fs.writeFile(join(dirname(repaired), "robotclaude.py"), "");
    await expect(runtime(context)).rejects.toThrow("Onverwachte inhoud");
    expect(await fs.readdir(project)).toEqual(["robotclaude.py"]);
  } finally {
    await fs.rm(temp, { force: true, recursive: true });
  }
}, 30000);
