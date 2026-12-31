import * as v from "vscode";
import { relative, dirname, basename, join, isAbsolute } from "node:path";
import { runtime } from "./runtime";
import { CoreProcess } from "./process";
import type { Reply, Request } from "./contracts";

export const relativeName = (folder: v.WorkspaceFolder, uri: v.Uri) =>
  relative(folder.uri.fsPath, uri.fsPath).replaceAll("\\", "/");
const relevant = (uri: v.Uri) =>
  uri.scheme === "file" &&
  /(?:\.(?:robot|resource|robot\.md|json)|\/pyproject\.toml)$/i.test(uri.path);
class Session {
  generation = 0;
  reload = false;
  watcher?: v.FileSystemWatcher;
  interpreter?: string;
  changed = new Set<string>();
  sent = new Map<string, number>();
  process?: CoreProcess;
  starting?: Promise<CoreProcess>;
  closed = false;
  constructor(
    readonly folder: v.WorkspaceFolder,
    private context: v.ExtensionContext,
    private epoch: number,
  ) {}
  dispose() {
    this.watcher?.dispose();
    this.closed = true;
    this.generation++;
    this.process?.dispose();
  }
  async start() {
    const python = await runtime(this.context);
    if (this.closed || !v.workspace.isTrusted)
      throw Error("Werkmap gesloten of niet vertrouwd");
    const core = (this.process = new CoreProcess(
      python,
      this.context.extension.packageJSON.version,
    ));
    this.sent.clear();
    await core.ready;
    return core;
  }
  async analyze<R extends Request>(
    req: R,
    doc?: v.TextDocument,
    token?: v.CancellationToken,
  ) {
    if (this.process?.failure) {
      this.process = undefined;
      this.starting = undefined;
    }
    const core = await (this.starting ??= this.start().catch((e) => {
      this.starting = undefined;
      throw e;
    }));
    if (this.closed || token?.isCancellationRequested || doc?.isClosed) return;
    const generation = this.generation;
    const folder = this.folder;
    const target = doc && relativeName(folder, doc.uri);
    const buffers: Record<string, string | null> = Object.create(null);
    const next = new Map<string, number>();
    for (const d of v.workspace.textDocuments) {
      if (
        !relevant(d.uri) ||
        (!d.isDirty && d !== doc) ||
        v.workspace.getWorkspaceFolder(d.uri) !== folder
      )
        continue;
      const name = relativeName(folder, d.uri);
      next.set(name, d.version);
      if (this.sent.get(name) !== d.version || this.changed.has(name))
        buffers[name] = d.getText();
    }
    for (const name of this.sent.keys())
      if (!next.has(name)) buffers[name] = null;
    this.sent = next;
    const cfg = v.workspace
      .getConfiguration("robotclaude", folder.uri)
      .inspect<unknown>("libraries");
    const libraries =
      cfg?.workspaceFolderValue ?? cfg?.workspaceValue ?? cfg?.globalValue;
    const excluded = (v.workspace.workspaceFolders ?? [])
      .map((f) => relativeName(folder, f.uri))
      .filter((p) => p && !p.startsWith("../"));
    const interpreter =
      v.workspace
        .getConfiguration("robotcode", folder.uri)
        .get<string>("python") ||
      v.workspace
        .getConfiguration("python", folder.uri)
        .get<string>("defaultInterpreterPath") ||
      "";
    if (this.interpreter !== interpreter) {
      this.interpreter = interpreter;
      this.watcher?.dispose();
      if (isAbsolute(interpreter) && !interpreter.startsWith("\\\\")) {
        const dir = dirname(interpreter);
        const site = join(
          basename(dir).toLowerCase() === "scripts" ? dirname(dir) : dir,
          "Lib",
          "site-packages",
        );
        this.watcher = v.workspace.createFileSystemWatcher(
          new v.RelativePattern(site, "*.dist-info{,/**}"),
        );
        const refresh = () => {
          this.generation++;
          this.reload = true;
          void v.commands.executeCommand("hideSuggestWidget");
        };
        this.watcher.onDidCreate(refresh);
        this.watcher.onDidChange(refresh);
        this.watcher.onDidDelete(refresh);
      }
    }
    const payload = {
      interpreter,
      refresh: this.reload,
      ...req,
      target,
      libraries,
      buffers,
      changed: [...this.changed],
      root: folder.uri.fsPath,
      excluded,
    };
    this.reload = false;
    this.changed.clear();
    const result = (await core.request(payload, generation)) as Reply<R>;
    if (
      core.failure ||
      this.generation !== generation ||
      this.closed ||
      token?.isCancellationRequested ||
      doc?.isClosed
    )
      return;
    if (doc && "call" in result && result.call) {
      const { start, end } = result.call;
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 0 ||
        start >= end ||
        end > doc.lineAt(req.line!).text.length
      )
        return;
    }
    if (doc) {
      const edits =
        "groups" in result
          ? [result.edit]
          : "items" in result
            ? result.items.map((i) => ("edit" in i ? i.edit : undefined))
            : [];
      for (const edit of edits)
        if (
          edit &&
          (!Number.isInteger(edit.offset) ||
            edit.offset < 0 ||
            edit.offset > doc.getText().length ||
            (edit.length !== undefined &&
              (!Number.isInteger(edit.length) ||
                edit.length < 0 ||
                edit.offset + edit.length > doc.getText().length)) ||
            typeof edit.text !== "string")
        )
          return;
    }
    return {
      ...result,
      stamp: result.stamp && this.epoch + "-" + result.stamp,
      core,
      generation,
      catalog: this,
      target,
    };
  }
}

export function bridge(context: v.ExtensionContext) {
  let epoch = 0;
  const sessions = new Map<v.WorkspaceFolder, Session>();
  function reset() {
    for (const s of sessions.values()) s.dispose();
    sessions.clear();
    epoch++;
  }
  const invalidated = new v.EventEmitter<void>();
  function change(uri: v.Uri) {
    if (!relevant(uri)) return;
    const folder = v.workspace.getWorkspaceFolder(uri);
    if (!folder) return;
    const session = sessions.get(folder);
    if (session) {
      const file = relativeName(folder, uri);
      session.changed.add(file);
      session.generation++;
    }
    invalidated.fire();
  }
  function invalidate() {
    reset();
    invalidated.fire();
  }
  async function query<R extends Request>(
    folder: v.WorkspaceFolder,
    req: R,
    doc?: v.TextDocument,
    token?: v.CancellationToken,
  ) {
    if (!v.workspace.isTrusted)
      throw Error("Werkruimte niet vertrouwd. Geen kern gestart.");
    if (folder.uri.scheme !== "file") throw Error("Open een lokale map.");
    let s = sessions.get(folder);
    if (!s) sessions.set(folder, (s = new Session(folder, context, epoch)));
    const version = doc?.version;
    const generation = s.generation;
    const result = await s.analyze(req, doc, token);
    // A create event can arrive while completing the very first line of a file.
    if (
      !result &&
      doc &&
      !doc.isClosed &&
      !s.closed &&
      !token?.isCancellationRequested &&
      doc.version === version &&
      generation !== s.generation
    )
      return s.analyze(req, doc, token);
    return result;
  }
  async function lookup<R extends Request>(
    doc: v.TextDocument,
    req: R,
    token?: v.CancellationToken,
  ) {
    const folder = v.workspace.getWorkspaceFolder(doc.uri);
    if (folder) return query(folder, req, doc, token).catch(() => undefined);
  }
  async function status() {
    try {
      const doc = v.window.activeTextEditor?.document;
      const folder =
        (doc && v.workspace.getWorkspaceFolder(doc.uri)) ??
        v.workspace.workspaceFolders?.[0];
      if (!folder) return "Open een lokale projectmap.";
      const result = await query(folder, { method: "status" });
      return result
        ? "Kern actief · libraries via " +
            result.origin +
            (result.notes?.length ? " · " + result.notes.join(" · ") : "") +
            (result.errors.length ? " · " + result.errors[0].message : "")
        : "Invoer gewijzigd. Probeer opnieuw.";
    } catch (e) {
      return (e as Error).message;
    }
  }
  const watch = v.workspace.createFileSystemWatcher(
    "**/*.{robot,resource,robot.md,json,toml}",
  );
  context.subscriptions.push(
    watch,
    invalidated,
    new v.Disposable(reset),
    watch.onDidCreate(change),
    watch.onDidDelete(change),
    watch.onDidChange(change),
    v.workspace.onDidChangeTextDocument((e) => {
      if (e.contentChanges.length) change(e.document.uri);
    }),
    v.workspace.onDidCloseTextDocument((d) => change(d.uri)),
    v.workspace.onDidOpenTextDocument((d) => {
      if (d.isDirty) change(d.uri);
    }),
    v.workspace.onDidChangeWorkspaceFolders(invalidate),
    v.workspace.onDidGrantWorkspaceTrust(invalidate),
    v.workspace.onDidChangeConfiguration((e) => {
      if (
        [
          "robotclaude",
          "robotcode.python",
          "python.defaultInterpreterPath",
        ].some((k) => e.affectsConfiguration(k))
      )
        invalidate();
    }),
    v.commands.registerCommand("robotclaude.refreshCatalog", async () => {
      if (!v.workspace.isTrusted) return;
      await v.commands.executeCommand("hideSuggestWidget");
      invalidate();
      const message = await status();
      void v.window.showInformationMessage(message);
      return message;
    }),
    v.commands.registerCommand("robotclaude.installRuntime", async () => {
      try {
        await runtime(context, true);
        invalidate();
        void v.window.showInformationMessage(
          "Runtime geïnstalleerd. Controleer RobotClaude: Status.",
        );
      } catch (e) {
        void v.window.showWarningMessage((e as Error).message);
      }
    }),
  );
  return { lookup, query, status, onChange: invalidated.event };
}
export type Bridge = ReturnType<typeof bridge>;
export type Lookup = Bridge["lookup"];
