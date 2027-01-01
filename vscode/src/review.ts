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
    ? "Controleer deze import handmatig · " + f.reason
    : "Geen gebruik gevonden. " + risk;
const config = (folder: v.WorkspaceFolder) =>
  v.workspace.getConfiguration("robotclaude", folder.uri);
const enabled = (folder: v.WorkspaceFolder) =>
  folder.uri.scheme === "file" && config(folder).get(setting, true) === true;

const applyingFixAll = new WeakSet<v.TextDocument>();
export async function applyFixAll(
  editor: v.TextEditor,
  edit: (builder: v.TextEditorEdit) => void,
) {
  const doc = editor.document;
  applyingFixAll.add(doc);
  try {
    return await editor.edit(edit);
  } finally {
    applyingFixAll.delete(doc);
  }
}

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
        if (f.reason) continue;
        const d = new v.Diagnostic(
          new v.Range(f.line, 0, f.line, f.text.length),
          message(f),
          v.DiagnosticSeverity.Warning,
        );
        d.source = "RobotClaude";
        d.code = "ImportUnused";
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
        async provideCodeActions(doc, range, actionContext) {
          const folder = v.workspace.getWorkspaceFolder(doc.uri);
          if (!folder || !enabled(folder)) return [];
          if (
            !results.has(folder) &&
            actionContext.triggerKind === v.CodeActionTriggerKind.Invoke &&
            /^\s*(?:resource|library)\s/i.test(
              doc.lineAt(range.start.line).text,
            )
          ) {
            // Ctrl+. can arrive before the debounced diagnostics refresh.
            const start = generation;
            const snapshot = await analyze(folder);
            if (!snapshot || start !== generation || doc.isClosed) return [];
            results.set(folder, snapshot);
          }
          const file = relativeName(folder, doc.uri);
          const item = results
            .get(folder)
            ?.items.find(
              (f) =>
                f.file === file && f.line === range.start.line && !f.continued,
            );
          if (!item || item.text !== doc.lineAt(item.line).text) return [];
          const action = new v.CodeAction(
            item.reason
              ? "RobotClaude · Import verwijderen (gebruik onzeker)"
              : "RobotClaude · Import verwijderen",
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
          (f) => !f.continued && f.file === file && f.line === line,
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
        if (!(await writable(doc))) return false;
        const fresh = await analyze(folder);
        if (
          !valid() ||
          fresh?.stamp !== snapshot.stamp ||
          !fresh.items.some(
            (f) =>
              f.file === file &&
              f.line === line &&
              !f.continued &&
              f.reason === item.reason &&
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
  registerAutomatic(context, core);
  invalidate();
}

export function registerAutomatic(context: v.ExtensionContext, core: Bridge) {
  const mode = (folder: v.WorkspaceFolder) =>
    v.workspace.isTrusted && enabled(folder)
      ? config(folder).get<string>("unusedImports.autoRemove", "off")
      : "off";
  const folderFor = (doc: v.TextDocument) =>
    doc.uri.scheme === "file" && v.languages.match(selector, doc)
      ? v.workspace.getWorkspaceFolder(doc.uri)
      : undefined;
  const protectedDocs = new WeakSet<v.TextDocument>();
  type Evidence = { context: string; used: string[] };
  let previous: (Evidence & { version: number }) | undefined;
  let timer: NodeJS.Timeout | undefined;
  let serial = 0;

  async function plan(
    doc: v.TextDocument,
    folder: v.WorkspaceFolder,
    expected: string,
    prior?: Evidence,
  ) {
    const version = doc.version;
    const valid = () =>
      !doc.isClosed &&
      mode(folder) === expected &&
      folderFor(doc) === folder &&
      doc.version === version;
    if (!valid() || !(await writable(doc))) return;
    const read = () =>
      core.query(
        folder,
        {
          method: "review",
          prior,
          automatic: expected === "immediate" ? "immediate" : true,
        },
        doc,
      );
    const snapshot = await read();
    const proof = snapshot?.proof;
    if (!valid() || !proof || !snapshot) return;
    const candidates = snapshot.removals ?? [];
    if (!candidates.length) return { proof, changes: [] };
    const fresh = await read();
    if (
      !valid() ||
      !fresh?.proof ||
      fresh.stamp !== snapshot.stamp ||
      fresh.proof.context !== proof.context ||
      fresh.catalog.generation !== fresh.generation
    )
      return;
    const changes: v.TextEdit[] = [];
    for (const item of candidates) {
      if (item.line >= doc.lineCount) return;
      const line = doc.lineAt(item.line);
      if (
        line.text !== item.text ||
        !fresh.removals?.some(
          (i) => i.line === item.line && i.text === item.text,
        )
      )
        return;
      changes.push(v.TextEdit.delete(line.rangeIncludingLineBreak));
    }
    return { proof, changes };
  }
  function schedule(changed: boolean, deletion = false) {
    const id = ++serial;
    clearTimeout(timer);
    if (!changed) previous = undefined;
    const editor = v.window.activeTextEditor;
    if (!editor) return;
    const doc = editor.document,
      folder = folderFor(doc);
    if (!folder || mode(folder) !== "immediate") return;
    const version = doc.version;
    const inspect = async () => {
      const result = await plan(
        doc,
        folder,
        "immediate",
        changed ? previous : undefined,
      );
      if (
        id !== serial ||
        editor !== v.window.activeTextEditor ||
        version !== doc.version ||
        mode(folder) !== "immediate"
      )
        return;
      const join = deletion && previous?.version === version - 1;
      previous = result && { ...result.proof, version };
      if (!result?.changes.length || protectedDocs.has(doc)) return;
      previous = undefined;
      await editor.edit(
        (b) => {
          for (const edit of result.changes) b.delete(edit.range);
        },
        { undoStopBefore: !join, undoStopAfter: true },
      );
    };
    timer = setTimeout(
      () =>
        void inspect().catch(() => {
          if (id === serial) previous = undefined;
        }),
      changed ? 650 : 0,
    );
  }
  async function save(
    doc: v.TextDocument,
    folder: v.WorkspaceFolder,
    expected: string,
  ) {
    const started = Date.now();
    const version = doc.version;
    const result = await plan(doc, folder, expected);
    if (
      Date.now() - started >= 1000 ||
      protectedDocs.has(doc) ||
      version !== doc.version ||
      mode(folder) !== expected
    )
      return [];
    return result?.changes ?? [];
  }
  context.subscriptions.push(
    new v.Disposable(() => {
      serial++;
      clearTimeout(timer);
    }),
    v.window.onDidChangeActiveTextEditor(() => schedule(false)),
    v.workspace.onDidChangeConfiguration(() => schedule(false)),
    v.workspace.onDidChangeWorkspaceFolders(() => schedule(false)),
    v.workspace.onDidChangeTextDocument((e) => {
      if (!e.contentChanges.length) return;
      // Fix All and Undo must survive the following Auto Save unchanged.
      if (e.reason || applyingFixAll.has(e.document))
        protectedDocs.add(e.document);
      else protectedDocs.delete(e.document);
      if (e.document === v.window.activeTextEditor?.document)
        schedule(
          !e.reason,
          e.contentChanges.every((c) => c.rangeLength > 0 && !c.text),
        );
    }),
    v.workspace.onWillSaveTextDocument((e) => {
      const doc = e.document,
        folder = folderFor(doc);
      if (!folder || protectedDocs.has(doc)) return;
      const expected =
        e.reason === v.TextDocumentSaveReason.Manual
          ? "onManualSave"
          : "onAutoSave";
      if (mode(folder) !== expected) return;
      e.waitUntil(
        Promise.race([
          save(doc, folder, expected).catch(() => []),
          new Promise<v.TextEdit[]>((resolve) =>
            setTimeout(() => resolve([]), 1000),
          ),
        ]),
      );
    }),
  );
  schedule(false);
}
