import * as v from "vscode";
import { randomUUID } from "node:crypto";

// Keep both sides read-only, including edits not yet saved to disk.
export async function preview(
  doc: v.TextDocument,
  after: string,
  conversion?: { target: v.Uri; note: string },
) {
  const scheme = "robotclaude-preview";
  const root = v.Uri.from({ scheme, path: "/" + randomUUID() });
  const left = root.with({
      path:
        root.path +
        "/" +
        (conversion ? v.workspace.asRelativePath(doc.uri) : "voor.robot"),
    }),
    right = root.with({
      path:
        root.path +
        "/" +
        (conversion
          ? v.workspace.asRelativePath(conversion.target)
          : "na.robot"),
    });
  const confirm = conversion
    ? "robotclaude.confirmConversion"
    : "robotclaude.confirmImports";
  const cancel = conversion
    ? "robotclaude.cancelConversion"
    : "robotclaude.cancelImports";
  const before = doc.getText();
  const disposables: v.Disposable[] = [];
  const tabs = v.window.tabGroups;
  const ours = (tab: v.Tab | undefined) =>
    tab?.input instanceof v.TabInputTextDiff &&
    tab.input.modified.toString() === right.toString();
  const active = () => ours(tabs.activeTabGroup.activeTab);
  const provider = v.workspace.registerTextDocumentContentProvider(scheme, {
    provideTextDocumentContent(uri) {
      if (uri.toString() === left.toString()) return before;
      if (uri.toString() === right.toString()) return after;
    },
  });
  disposables.push(provider);
  try {
    await v.commands.executeCommand(
      "vscode.diff",
      left,
      right,
      conversion
        ? v.workspace.asRelativePath(doc.uri) +
            " → " +
            v.workspace.asRelativePath(conversion.target) +
            " · Verwijzingen kunnen breken" +
            conversion.note
        : "Fix All Missing Imports · " +
            v.workspace.asRelativePath(doc.uri) +
            " · Kies onderaan Toepassen of Annuleren",
      { preview: false },
    );
    if (!active()) return false;
    return await new Promise<boolean>((resolve) => {
      const check = () => {
        if (!active()) resolve(false);
      };
      disposables.push(
        tabs.onDidChangeTabs(check),
        tabs.onDidChangeTabGroups(check),
      );
      for (const [command, text, priority] of [
        [
          confirm,
          conversion
            ? "$(check) Bestand wisselen"
            : "$(check) Imports toepassen",
          10001,
        ],
        [cancel, "$(close) Annuleren", 10000],
      ] as const) {
        const button = v.window.createStatusBarItem(
          v.StatusBarAlignment.Left,
          priority,
        );
        button.command = command;
        button.text = text;
        button.backgroundColor = new v.ThemeColor(
          "statusBarItem.warningBackground",
        );
        disposables.push(
          button,
          v.commands.registerCommand(command, () =>
            resolve(active() && command === confirm),
          ),
        );
        button.show();
      }
    });
  } finally {
    for (const d of disposables) d.dispose();
    const tab = tabs.all.flatMap((g) => g.tabs).find(ours);
    if (tab) {
      const restore = active() && !doc.isClosed;
      await tabs.close(tab, true);
      if (restore && !doc.isClosed) await v.window.showTextDocument(doc);
    }
  }
}
