import * as v from "vscode";
import * as path from "node:path";
import { readFile } from "node:fs/promises";
import { Catalog, allowed, local } from "./catalog";

export const excluded =
  "**/{.git,.venv,node_modules,.vscode-test,.tools,.work,dist,out,build,coverage}/**";

export function workspaceIndex(context: v.ExtensionContext) {
  const folders = new Map<string, { catalog: Catalog; ready: Promise<void> }>();
  const relative = (folder: v.WorkspaceFolder, uri: v.Uri) =>
    path.relative(folder.uri.fsPath, uri.fsPath).replaceAll("\\", "/");
  function configure(folder: v.WorkspaceFolder, catalog: Catalog) {
    return catalog.update(
      "",
      v.workspace
        .getConfiguration("robotclaude", folder.uri)
        .get("libraries", []),
    );
  }
  function start(folder: v.WorkspaceFolder) {
    const root = folder.uri.fsPath;
    const catalog = new Catalog(async (file) => {
      const full = await local(root, file);
      const uri = v.Uri.file(full);
      if (v.workspace.getWorkspaceFolder(uri) !== folder)
        throw Error("Andere projectmap");
      return (
        v.workspace.textDocuments
          .find((doc) => doc.uri.toString() === uri.toString())
          ?.getText() ?? readFile(full, "utf8")
      );
    });
    const ready = Promise.all([
      configure(folder, catalog),
      v.workspace
        .findFiles(new v.RelativePattern(folder, "**/*.resource"), excluded)
        .then((files) =>
          Promise.all(
            files.map((uri) => catalog.update(relative(folder, uri))),
          ),
        ),
    ]).then(() => {});
    folders.set(root, { catalog, ready });
  }
  function reset() {
    folders.clear();
    for (const folder of v.workspace.workspaceFolders ?? [])
      if (folder.uri.scheme === "file") start(folder);
  }
  reset();
  const watcher = v.workspace.createFileSystemWatcher("**/*.{resource,json}");
  function changed(uri: v.Uri) {
    const folder = v.workspace.getWorkspaceFolder(uri);
    if (!folder) return;
    const entry = folders.get(folder.uri.fsPath),
      file = relative(folder, uri);
    if (!entry || !allowed(file)) return;
    if (file.endsWith(".resource")) void entry.catalog.update(file);
    else if (file.endsWith(".json")) void configure(folder, entry.catalog);
  }
  context.subscriptions.push(
    watcher,
    watcher.onDidCreate(changed),
    watcher.onDidChange(changed),
    watcher.onDidDelete(changed),
    v.workspace.onDidChangeWorkspaceFolders(reset),
    v.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("robotclaude.libraries"))
        for (const folder of v.workspace.workspaceFolders ?? []) {
          const entry = folders.get(folder.uri.fsPath);
          if (entry) void configure(folder, entry.catalog);
        }
    }),
    v.workspace.onDidChangeTextDocument((e) => {
      if (e.contentChanges.length) changed(e.document.uri);
    }),
    v.workspace.onDidCloseTextDocument((doc) => changed(doc.uri)),
  );
  async function lookup(doc: v.TextDocument, q: string, prefix = false) {
    const folder = v.workspace.getWorkspaceFolder(doc.uri);
    const entry = folder && folders.get(folder.uri.fsPath);
    if (!folder || !entry) return;
    await entry.ready;
    if (folders.get(folder.uri.fsPath) !== entry) return;
    const target = relative(folder, doc.uri),
      catalog = entry.catalog;
    return {
      ...catalog.query(target, doc.getText(), q, prefix),
      target,
      generation: catalog.generation,
      catalog,
    };
  }
  context.subscriptions.push(
    v.commands.registerCommand("robotclaude.catalog", async () => {
      const doc = v.window.activeTextEditor?.document;
      const result = doc && (await lookup(doc, "", true));
      const message = result
        ? [
            ...new Set([...result.items.map((x) => x.path), ...result.reasons]),
          ].join(" · ")
        : "Open een bestand in de projectmap";
      void v.window.showInformationMessage(
        message || "Geen importeerbare bronnen",
      );
      return message;
    }),
  );
  return lookup;
}
export type Lookup = ReturnType<typeof workspaceIndex>;
