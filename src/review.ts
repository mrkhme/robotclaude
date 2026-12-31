import * as v from "vscode";
import { selector, writable } from "./fixes";
import { relativeName, type Bridge } from "./bridge";
import type { Finding } from "./contracts";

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
type Snapshot = {
  items: Finding[];
  stamp: string;
  errors: { message: string }[];
};
export function registerReview(context: v.ExtensionContext, core: Bridge) {
  const diagnostics = v.languages.createDiagnosticCollection(
    "robotclaude.imports",
  );
  const results = new Map<v.WorkspaceFolder, Snapshot>();
  let generation = 0;
  function analyze(folder: v.WorkspaceFolder) {
    return core.query(folder, { method: "review" }).catch(() => undefined);
  }
  let timer: NodeJS.Timeout | undefined;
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
  context.subscriptions.push(
    diagnostics,
    core.onChange(invalidate),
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
          snapshot.errors[0]?.message ?? "Geen importmeldingen gevonden.",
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
