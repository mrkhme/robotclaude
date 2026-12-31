import * as v from "vscode";
import { randomUUID } from "node:crypto";
import { lstatSync, writeFileSync } from "node:fs";
import { relativeName, type Bridge } from "./bridge";
import { diagram } from "./diagram";
type Direction = "impact" | "dependencies";
const stale =
  "Project of kern gewijzigd. Ververs het diagram of selecteer opnieuw.";
function page(view: v.Webview, dist: v.Uri) {
  const nonce = randomUUID();
  const script = (file: string) =>
    '<script nonce="' +
    nonce +
    '" src="' +
    view.asWebviewUri(v.Uri.joinPath(dist, file)) +
    '"></script>';
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
 <style>
 body{padding:1rem}button,input{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);padding:6px 10px;margin:3px;border:1px solid transparent;border-radius:3px}
 button:hover,button:focus,input:focus{border-color:var(--vscode-focusBorder);cursor:pointer}
 #notes,pre{white-space:pre-wrap;overflow-wrap:anywhere}
 #viewport{height:56vh;overflow:auto;background:white;cursor:grab}
 #output{width:max-content;transform-origin:top left;color:#222}
 .node{cursor:pointer}
 </style></head><body><h2>Suiteafhankelijkheden</h2>
 <div id="controls"><label>Filter op pad <input id="filter" type="search"></label></div>
 <div id="groups"></div><p id="notes" role="status"></p>
 <div id="viewport" tabindex="0" aria-label="Diagram, verschuif met pijltoetsen"><div id="output"></div></div>
 <p id="timing"></p><details><summary>Bron markeren of import openen</summary><div id="paths"></div></details>
 <details id="raw"><summary>Mermaid-bron</summary><pre id="source"></pre></details>${script("mermaid.min.js")}${script("diagram.js")}</body></html>`;
}
async function openDiagram(
  context: v.ExtensionContext,
  bridge: Bridge,
  command: string,
  uri?: v.Uri,
  many?: v.Uri[],
) {
  const active = uri ?? v.window.activeTextEditor?.document.uri;
  const selection =
    command === "impact" || command === "outgoing"
      ? many?.length
        ? many
        : active
          ? [active]
          : []
      : [];
  if ((command === "impact" || command === "outgoing") && !selection.length)
    throw Error("Selecteer een lokale bron.");
  const folders = v.workspace.workspaceFolders ?? [];
  const folder = selection.length
    ? v.workspace.getWorkspaceFolder(selection[0])
    : folders.length === 1
      ? folders[0]
      : await v.window.showWorkspaceFolderPick();
  if (
    !folder ||
    selection.some(
      (p) =>
        p.scheme !== "file" || v.workspace.getWorkspaceFolder(p) !== folder,
    )
  )
    throw Error("Selecteer bronnen in één lokale projectmap.");
  const query = async (starts?: string[], direction?: Direction) => {
    const usage = v.workspace
      .getConfiguration("robotclaude", folder.uri)
      .get<boolean>("unusedImports.enabled", false);
    const result = await bridge.query(folder, {
      method: "graph",
      usage,
      starts,
      direction,
    });
    if (!result?.stamp || result.core.failure)
      throw Error(result?.errors[0]?.message || stale);
    return result;
  };
  let base = await query();
  let starts: string[] | undefined;
  const direction = command === "outgoing" ? "dependencies" : "impact";
  function current() {
    return (
      !base.core.failure &&
      !base.catalog.closed &&
      base.core === base.catalog.process &&
      base.catalog.generation === base.generation &&
      v.workspace.isTrusted
    );
  }
  async function checked(ids?: string[], way?: Direction) {
    if (!current()) throw Error(stale);
    const next = await query(ids, way);
    if (!current() || next.core !== base.core || next.stamp !== base.stamp)
      throw Error(stale);
    return next;
  }
  if (command === "libraryImpact") {
    const choice = await v.window.showQuickPick(
      base.nodes
        .filter((n) => n.kind === "library")
        .map(({ id, label }) => ({ id, label })),
      { placeHolder: "Kies een geïmporteerde library" },
    );
    if (!choice) return;
    starts = [choice.id];
  } else if (selection.length) {
    starts = selection.flatMap((p) => {
      const path = relativeName(folder, p);
      const matches = base.nodes.filter(
        (n) =>
          n.kind !== "library" &&
          (!path || n.id === path || n.id.startsWith(path + "/")),
      );
      if (!matches.length)
        throw Error(
          "Selecteer een bestaande suite, resource of map met bronnen.",
        );
      return matches.map((n) => n.id);
    });
  }
  let graph = starts ? await checked(starts, direction) : base;
  const dist = v.Uri.joinPath(context.extensionUri, "dist");
  const panel = v.window.createWebviewPanel(
    "robotclaude.diagram",
    "Suiteafhankelijkheden",
    v.ViewColumn.Active,
    {
      enableScripts: true,
      localResourceRoots: [dist],
      retainContextWhenHidden: true,
    },
  );
  const view = panel.webview;
  const collapsed = new Set<string>();
  let marked = new Set<string>(),
    filter = "",
    sequence = 0,
    busy = false,
    closed = false;
  let shown = diagram(graph);
  const group = (id: string) => (id.includes("/") ? id.split("/")[0] : "");
  let groups: string[] = [];
  function render() {
    groups = [...new Set(graph.nodes.map((n) => group(n.id)).filter(Boolean))];
    const hidden = new Set(
      graph.nodes
        .filter(
          (n) =>
            collapsed.has(group(n.id)) ||
            !n.label.toLowerCase().includes(filter),
        )
        .map((n) => n.id),
    );
    shown = diagram(graph, hidden, marked);
    void view.postMessage({
      ...shown,
      sequence: ++sequence,
      groups: groups.map((g) => (collapsed.has(g) ? "＋ " : "− ") + g),
    });
  }
  const clear = () => {
    if (!closed) void view.postMessage({ stale: true, sequence: ++sequence });
  };
  const watcher = bridge.onChange(() => {
    if (!current()) clear();
  });
  panel.onDidDispose(() => {
    closed = true;
    watcher.dispose();
  });
  context.subscriptions.push(panel);
  view.onDidReceiveMessage(async (msg) => {
    if (!msg || busy || (msg.sequence !== sequence && msg.action !== "ready"))
      return;
    if (
      msg.action === "rendered" &&
      Number.isSafeInteger(msg.index) &&
      msg.index >= 0
    ) {
      panel.title = "Suiteafhankelijkheden · " + msg.index + " ms";
      return;
    }
    busy = true;
    try {
      const i = Number.isSafeInteger(msg.index) ? msg.index : -1;
      if (msg.action === "refresh") {
        base = await query();
        graph = starts ? await checked(starts, direction) : base;
        marked.clear();
      } else if (!current()) throw Error(stale);
      else if (msg.action === "reset") {
        filter = "";
        collapsed.clear();
        marked.clear();
        graph = base;
        starts = undefined;
      } else if (msg.action === "filter" && typeof msg.text === "string")
        filter = msg.text.toLowerCase();
      else if (msg.action === "group" && groups[i]) {
        const g = groups[i];
        if (!collapsed.delete(g)) collapsed.add(g);
      } else if (msg.action === "mark" && shown.nodes[i]) {
        const impact = await checked([shown.nodes[i].id], "impact");
        marked = new Set(impact.nodes.map((n) => n.id));
      } else if (msg.action === "open" && shown.edges[i]) {
        const edge = shown.edges[i];
        await checked();
        const location = v.Uri.joinPath(folder.uri, edge.from);
        if (closed || v.workspace.getWorkspaceFolder(location) !== folder)
          return;
        const doc = await v.workspace.openTextDocument(location);
        if (!current() || closed || edge.line >= doc.lineCount)
          throw Error(stale);
        await v.window.showTextDocument(doc, {
          selection: doc.lineAt(edge.line).range,
        });
        return;
      } else if (msg.action === "export") {
        const dest = await v.window.showSaveDialog({
          defaultUri: v.Uri.joinPath(folder.uri, "afhankelijkheden.md"),
          filters: { Markdown: ["md"] },
        });
        if (!dest || closed) return;
        if (
          dest.scheme !== "file" ||
          !/\.md$/i.test(dest.path) ||
          /\.robot\.md$/i.test(dest.path)
        )
          throw Error(
            "Kies een lokaal Markdown-document buiten de testsuites.",
          );
        const before = lstatSync(dest.fsPath, { throwIfNoEntry: false });
        if (
          before &&
          (!before.isFile() ||
            (await v.window.showWarningMessage(
              "Bestaand bestand overschrijven?",
              { modal: true },
              "Overschrijven",
            )) !== "Overschrijven")
        )
          return;
        await checked();
        if (closed || msg.sequence !== sequence) throw Error(stale);
        const now = lstatSync(dest.fsPath, { throwIfNoEntry: false });
        if (
          before?.ino !== now?.ino ||
          before?.mtimeMs !== now?.mtimeMs ||
          v.workspace.textDocuments.some(
            (d) =>
              d.isDirty &&
              d.uri.fsPath.toLowerCase() === dest.fsPath.toLowerCase(),
          )
        )
          throw Error("Doel gewijzigd.");
        writeFileSync(dest.fsPath, shown.markdown, {
          flag: before ? "w" : "wx",
        });
        return;
      } else if (msg.action !== "ready") return;
      if (!closed) render();
    } catch (e) {
      clear();
      void v.window.showWarningMessage((e as Error).message);
    } finally {
      busy = false;
    }
  });
  view.html = page(view, dist);
  return shown.markdown;
}
export function registerDependencies(
  context: v.ExtensionContext,
  bridge: Bridge,
) {
  for (const name of ["dependencies", "impact", "outgoing", "libraryImpact"])
    context.subscriptions.push(
      v.commands.registerCommand(
        "robotclaude." + name,
        (uri?: v.Uri, selected?: v.Uri[]) =>
          openDiagram(context, bridge, name, uri, selected).catch((e) => {
            void v.window.showWarningMessage(e.message);
          }),
      ),
    );
}
