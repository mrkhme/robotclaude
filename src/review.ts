import * as v from "vscode";
import { relative } from "node:path";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { allowed, local } from "./catalog";
import { libraries } from "./library";
import { selector, writable } from "./fixes";
import { excluded } from "./workspace";
import { review, type Finding } from "./usage";

const setting = "unusedImports.enabled";
const remove = "robotclaude.removeImport";
const risk =
  "Initialisatie of gebruik buiten de workspace kan nodig zijn. Verwijderen kan gevolgen hebben.";
const message = (f: Finding) =>
  f.reason
    ? "Gebruik niet vast te stellen · " + f.reason
    : "Geen gebruik gevonden. " + risk;
const config = (folder: v.WorkspaceFolder) =>
  v.workspace.getConfiguration("robotclaude", folder.uri);
const enabled = (folder: v.WorkspaceFolder) =>
  folder.uri.scheme === "file" && config(folder).get(setting) === true;
const relativeName = (folder: v.WorkspaceFolder, uri: v.Uri) =>
  relative(folder.uri.fsPath, uri.fsPath).replaceAll("\\", "/");

async function scan(folder: v.WorkspaceFolder, current: () => boolean) {
  const files = new Map<string, string>();
  const hash = createHash("sha256");
  const buffers = new Map(
    v.workspace.textDocuments
      .filter(
        (d) =>
          d.uri.scheme === "file" &&
          v.workspace.getWorkspaceFolder(d.uri) === folder,
      )
      .map((d) => [relativeName(folder, d.uri), d]),
  );
  async function read(file: string) {
    const path = await local(folder.uri.fsPath, file);
    if (v.workspace.getWorkspaceFolder(v.Uri.file(path)) !== folder)
      throw Error("Andere map");
    const disk = await readFile(path, "utf8");
    const text = buffers.get(file)?.getText() ?? disk;
    hash.update(JSON.stringify([file, text, disk === text ? null : disk]));
    return text;
  }
  const list = await v.workspace.findFiles(
    new v.RelativePattern(folder, "**/*.{robot,resource,robot.md}"),
    excluded,
  );
  const names = new Set(
    list
      .filter((u) => v.workspace.getWorkspaceFolder(u) === folder)
      .map((u) => relativeName(folder, u)),
  );
  // VS Code houdt ook schone buffers van al verwijderde bestanden vast.
  for (const [file, doc] of buffers)
    if (
      doc.isDirty &&
      /\.(robot|resource|robot\.md)$/i.test(file) &&
      allowed(file)
    )
      names.add(file);
  let incomplete: string | undefined;
  for (const file of [...names].sort()) {
    if (!current()) return;
    if (file.endsWith(".robot.md")) {
      incomplete = "Niet-ondersteunde suite " + file;
      continue;
    }
    try {
      files.set(file, await read(file));
    } catch {
      incomplete = "Onleesbaar bestand " + file;
    }
  }
  const entries = config(folder).get("libraries", []);
  hash.update(JSON.stringify(entries));
  const libs = await libraries(entries, read, 0);
  return {
    stamp: hash.digest("hex"),
    items: review(files, libs.sources, incomplete),
  };
}

type Snapshot = NonNullable<Awaited<ReturnType<typeof scan>>>;
export function registerReview(context: v.ExtensionContext) {
  const diagnostics = v.languages.createDiagnosticCollection(
    "robotclaude.imports",
  );
  const results = new Map<v.WorkspaceFolder, Snapshot>();
  let generation = 0;
  function analyze(folder: v.WorkspaceFolder) {
    const start = generation;
    return scan(folder, () => generation === start).catch(() => undefined);
  }
  let timer: NodeJS.Timeout | undefined;
  const watcher = v.workspace.createFileSystemWatcher(
    "**/*.{robot,resource,robot.md,json}",
  );
  async function refresh() {
    const start = generation;
    for (const folder of v.workspace.workspaceFolders ?? []) {
      if (!enabled(folder)) continue;
      const snapshot = await analyze(folder);
      if (start !== generation) return;
      if (!snapshot || !enabled(folder)) continue;
      results.set(folder, snapshot);
      const groups = new Map<string, v.Diagnostic[]>();
      for (const f of snapshot.items) {
        const d = new v.Diagnostic(
          new v.Range(f.line, 0, f.line, f.text.length),
          message(f),
          f.reason
            ? v.DiagnosticSeverity.Information
            : v.DiagnosticSeverity.Warning,
        );
        d.source = "RobotClaude";
        d.code = f.reason ? "ImportUnknown" : "ImportUnused";
        const group = groups.get(f.file) ?? [];
        group.push(d);
        groups.set(f.file, group);
      }
      for (const [file, group] of groups)
        diagnostics.set(v.Uri.joinPath(folder.uri, file), group);
    }
  }
  function invalidate() {
    generation++;
    clearTimeout(timer);
    results.clear();
    diagnostics.clear();
    if (v.workspace.workspaceFolders?.some(enabled))
      timer = setTimeout(() => void refresh(), 350);
  }
  function changed(uri: v.Uri) {
    const folder = v.workspace.getWorkspaceFolder(uri);
    if (
      folder &&
      enabled(folder) &&
      /\.(robot|resource|robot\.md|json)$/i.test(uri.path) &&
      allowed(relativeName(folder, uri))
    )
      invalidate();
  }
  context.subscriptions.push(
    diagnostics,
    watcher,
    watcher.onDidCreate(changed),
    watcher.onDidDelete(changed),
    watcher.onDidChange(changed),
    v.workspace.onDidChangeWorkspaceFolders(invalidate),
    v.workspace.onDidChangeConfiguration((e) => {
      if (
        e.affectsConfiguration("robotclaude." + setting) ||
        e.affectsConfiguration("robotclaude.libraries")
      )
        invalidate();
    }),
    v.workspace.onDidChangeTextDocument((e) => {
      if (e.contentChanges.length) changed(e.document.uri);
    }),
    v.workspace.onDidOpenTextDocument((doc) => {
      if (doc.isDirty) changed(doc.uri);
    }),
    v.workspace.onDidCloseTextDocument((doc) => changed(doc.uri)),
    new v.Disposable(() => {
      generation++;
      clearTimeout(timer);
    }),
    v.commands.registerCommand("robotclaude.inspectImports", async () => {
      const doc = v.window.activeTextEditor?.document;
      const folder = doc && v.workspace.getWorkspaceFolder(doc.uri);
      if (!folder || !enabled(folder))
        return v.window.showInformationMessage(
          "Open een bestand in een map met importcontrole aan.",
        );
      const start = generation;
      const snapshot = await analyze(folder);
      if (start !== generation || !snapshot)
        return v.window.showInformationMessage(
          "Analyse onderbroken. Probeer opnieuw.",
        );
      const choices = snapshot.items.map((f) => ({
        label: f.file + " · " + (f.line + 1),
        description: f.text,
        detail: message(f),
        f,
      }));
      if (!choices.length)
        return v.window.showInformationMessage(
          "Geen importmeldingen gevonden.",
        );
      const choice = await v.window.showQuickPick(choices, {
        title: "RobotClaude · Imports controleren",
        matchOnDescription: true,
        matchOnDetail: true,
      });
      if (choice && start === generation && enabled(folder)) {
        const { file, line } = choice.f;
        await v.window.showTextDocument(v.Uri.joinPath(folder.uri, file), {
          selection: new v.Range(line, 0, line, 0),
        });
      }
    }),
    v.languages.registerCodeActionsProvider(
      selector,
      {
        provideCodeActions(doc, range) {
          const folder = v.workspace.getWorkspaceFolder(doc.uri);
          if (!folder || !enabled(folder)) return [];
          const file = relativeName(folder, doc.uri);
          const item = results
            .get(folder)
            ?.items.find(
              (f) =>
                f.file === file && f.line === range.start.line && !f.reason,
            );
          if (!item || item.text !== doc.lineAt(item.line).text) return [];
          const action = new v.CodeAction(
            "RobotClaude · Import verwijderen…",
            v.CodeActionKind.QuickFix,
          );
          action.command = {
            command: remove,
            title: action.title,
            arguments: [doc.uri.toString(), doc.version, item.line, generation],
          };
          return [action];
        },
      },
      { providedCodeActionKinds: [v.CodeActionKind.QuickFix] },
    ),
    v.commands.registerCommand(
      remove,
      async (uri: string, version: number, line: number, start: number) => {
        const editor = v.window.activeTextEditor;
        if (!editor) return false;
        const doc = editor.document,
          folder = v.workspace.getWorkspaceFolder(doc.uri);
        if (!folder || doc.uri.toString() !== uri) return false;
        const snapshot = results.get(folder);
        const file = relativeName(folder, doc.uri);
        const item = snapshot?.items.find(
          (f) => !f.reason && f.file === file && f.line === line,
        );
        const valid = () =>
          generation === start &&
          enabled(folder) &&
          v.window.activeTextEditor === editor &&
          doc.version === version &&
          !doc.isClosed;
        if (
          !snapshot ||
          !item ||
          !valid() ||
          doc.lineAt(line).text !== item.text
        )
          return false;
        const answer = await v.window.showQuickPick(
          [
            { label: "Annuleren", detail: risk },
            {
              label: "Verwijderen",
              description: "− " + item.text,
              detail: risk,
            },
          ],
          {
            title: "RobotClaude · " + file + " · regel " + (line + 1),
            placeHolder: "Verwijder deze regel? " + item.text,
          },
        );
        if (
          answer?.label !== "Verwijderen" ||
          !valid() ||
          !(await writable(doc))
        )
          return false;
        const fresh = await analyze(folder);
        if (
          !valid() ||
          fresh?.stamp !== snapshot.stamp ||
          !fresh.items.some(
            (f) =>
              f.file === file &&
              f.line === line &&
              !f.reason &&
              f.text === item.text,
          )
        )
          return false;
        try {
          return await editor.edit((b) =>
            b.delete(doc.lineAt(line).rangeIncludingLineBreak),
          );
        } catch {
          return false;
        }
      },
    ),
  );
  invalidate();
}
