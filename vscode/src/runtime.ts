import * as v from "vscode";
import * as path from "node:path";
import { realpath } from "node:fs/promises";
import * as manifest from "../../dist/runtime.json";
import { managedPython } from "./runtimeInstall";

async function physical(dir: string): Promise<string> {
  try {
    return await realpath(dir);
  } catch (e) {
    if (
      (e as NodeJS.ErrnoException).code !== "ENOENT" ||
      path.dirname(dir) === dir
    )
      throw e;
    return path.join(await physical(path.dirname(dir)), path.basename(dir));
  }
}

export async function runtime(
  context: v.ExtensionContext,
  install = false,
): Promise<string> {
  if (!v.workspace.isTrusted)
    throw new Error("Geen runtime in een niet-vertrouwde werkruimte.");
  if (process.platform !== "win32" || process.arch !== "x64")
    throw new Error("De beheerde runtime vereist Windows x64.");
  const storage = await physical(context.globalStorageUri.fsPath);
  for (const folder of v.workspace.workspaceFolders ?? []) {
    if (folder.uri.scheme !== "file") continue;
    const rel = path.relative(await physical(folder.uri.fsPath), storage);
    if (!path.isAbsolute(rel) && rel.split(path.sep)[0] !== "..")
      throw new Error("Kies een werkmap buiten de runtimeopslag.");
  }
  let source;
  if (install) {
    const selected = await v.window.showOpenDialog({
      title: "Selecteer de uitgepakte map runtime",
      canSelectFiles: false,
      canSelectFolders: true,
      canSelectMany: false,
    });
    if (
      !selected ||
      selected[0]?.scheme !== "file" ||
      (await v.window.showWarningMessage(
        `Lokale runtime ${manifest.version} installeren en testen in ${storage}?`,
        { modal: true },
        "Installeren",
      )) !== "Installeren"
    )
      throw new Error("Runtime-installatie geannuleerd.");
    source = selected[0].fsPath;
  }
  try {
    return await managedPython(storage, manifest, source);
  } catch (e) {
    const reason =
      (e as NodeJS.ErrnoException).code === "ENOENT"
        ? "Runtime ontbreekt of is onvolledig."
        : (e as Error).message;
    throw new Error(
      `${reason} Gebruik RobotClaude: Runtime installeren (${manifest.version}).`,
    );
  }
}
