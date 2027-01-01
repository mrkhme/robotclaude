import * as v from "vscode";
import { selector, writable } from "./fixes";
import type { Lookup } from "./bridge";

export function registerCompletion(
  context: v.ExtensionContext,
  lookup: Lookup,
) {
  let offered: v.TextDocument | undefined;
  let cursor: v.Position | undefined;
  function dismiss() {
    const active = offered && v.window.activeTextEditor?.document === offered;
    offered = undefined;
    if (active) return v.commands.executeCommand("hideSuggestWidget");
  }
  const watcher = v.workspace.createFileSystemWatcher(
    "**/*.{resource,robot,json,toml}",
  );
  context.subscriptions.push(
    watcher,
    watcher.onDidChange(dismiss),
    watcher.onDidCreate(dismiss),
    watcher.onDidDelete(dismiss),
    v.workspace.onDidChangeWorkspaceFolders(dismiss),
    v.workspace.onDidChangeConfiguration((e) => {
      if (
        [
          "robotclaude",
          "robotcode.python",
          "python.defaultInterpreterPath",
        ].some((k) => e.affectsConfiguration(k))
      )
        dismiss();
    }),
    v.workspace.onDidCloseTextDocument((doc) => {
      if (
        doc === offered ||
        /\.(resource|robot|json|toml)$/i.test(doc.fileName)
      )
        dismiss();
    }),
    v.workspace.onDidChangeTextDocument((e) => {
      if (!offered || !e.contentChanges.length) return;
      // VS Code refreshes an incomplete list when the prefix grows. Hiding
      // it here can close the replacement list after the next keystroke.
      const [change] = e.contentChanges;
      if (
        e.document === offered &&
        cursor &&
        e.contentChanges.length === 1 &&
        change.rangeLength === 0 &&
        change.range.start.isEqual(cursor) &&
        /^[\p{L}\p{N}_]+$/u.test(change.text)
      ) {
        cursor = cursor.translate(0, change.text.length);
        return;
      }
      if (
        e.document === offered ||
        /\.(resource|robot|json|toml)$/i.test(e.document.fileName)
      )
        dismiss();
    }),
    v.languages.registerCompletionItemProvider(selector, {
      async provideCompletionItems(doc, pos, token) {
        if (
          token.isCancellationRequested ||
          !v.workspace
            .getConfiguration("robotclaude", doc)
            .get("completion.enabled", true)
        )
          return;
        const version = doc.version;
        if (!(await writable(doc))) return;
        const result = await lookup(
          doc,
          { method: "completion", line: pos.line, character: pos.character },
          token,
        );
        const call = result?.call;
        if (
          !call ||
          !result ||
          result.generation !== result.catalog.generation ||
          token.isCancellationRequested ||
          version !== doc.version
        )
          return;
        const items = result.items.flatMap((source) => {
          const edit = source.edit;
          if (!edit) return [];
          const ref = source.reference;
          const item = new v.CompletionItem(
            {
              label: source.name,
              detail:
                source.kind === "Library" ? " · niet geïmporteerd" : undefined,
              description: ref
                ? edit.label + " · " + ref.status
                : source.kind + " · " + edit.label,
            },
            v.CompletionItemKind.Function,
          );
          // Give explicit project sources precedence over standard suggestions.
          if (source.kind === "Library" && source.revision === 0)
            item.sortText = "zz_" + source.name;
          if (ref) {
            item.sortText = "zzz_" + source.name;
            item.detail =
              ref.package +
              " " +
              ref.version +
              " · Python-pakket " +
              ref.status;
            item.documentation =
              ref.source + "\nVoegt de Library-regel toe zonder installatie.";
          } else if (source.kind === "Library") {
            item.detail =
              edit.label + " · nog niet geïmporteerd in Robot Framework";
          }
          item.insertText = source.name;
          item.range = new v.Range(pos.line, call.start, pos.line, call.end);
          item.filterText = call.name + source.name;
          item.additionalTextEdits = [
            v.TextEdit.insert(doc.positionAt(edit.offset), edit.text),
          ];
          return [item];
        });
        if (items.length) {
          offered = doc;
          cursor = pos;
        } else if (doc === offered && cursor?.isEqual(pos)) {
          // A background review can observe a deletion before the file watcher.
          await dismiss();
        }
        return new v.CompletionList(items, true);
      },
    }),
  );
}
