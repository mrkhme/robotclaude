import * as v from "vscode";
import { prefix } from "./prefix";
import { plan } from "./plan";
import { selector, writable } from "./fixes";
import type { Lookup } from "./workspace";

export function registerCompletion(
  context: v.ExtensionContext,
  lookup: Lookup,
) {
  let offered: v.TextDocument | undefined;
  let cursor: v.Position | undefined;
  function dismiss() {
    if (offered && v.window.activeTextEditor?.document === offered)
      void v.commands.executeCommand("hideSuggestWidget");
    offered = undefined;
  }
  const watcher = v.workspace.createFileSystemWatcher("**/*.{resource,json}");
  context.subscriptions.push(
    watcher,
    watcher.onDidChange(dismiss),
    watcher.onDidCreate(dismiss),
    watcher.onDidDelete(dismiss),
    v.workspace.onDidChangeWorkspaceFolders(dismiss),
    v.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("robotclaude")) dismiss();
    }),
    v.workspace.onDidCloseTextDocument((doc) => {
      if (doc === offered || /\.(resource|json)$/i.test(doc.fileName))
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
        /\.(resource|json)$/i.test(e.document.fileName)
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
        const version = doc.version,
          text = doc.getText();
        const call = prefix(text, pos.line, pos.character);
        if (!call || !(await writable(doc))) return;
        const result = await lookup(doc, call.name, true);
        if (
          !result ||
          result.generation !== result.catalog.generation ||
          token.isCancellationRequested ||
          version !== doc.version
        )
          return;
        const items = result.items.flatMap((source) => {
          const edit = plan(text, result.target, source);
          if (!edit) return [];
          const item = new v.CompletionItem(
            {
              label: source.name,
              description: source.kind + " · " + edit.label,
            },
            v.CompletionItemKind.Function,
          );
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
        }
        return new v.CompletionList(items, true);
      },
    }),
  );
}
