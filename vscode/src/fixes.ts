import * as v from "vscode";
import { isMissing, keywordMissing } from "./status";
import type { Lookup } from "./bridge";

export const selector: v.DocumentSelector = ["robot", "resource"].map(
  (ext) => ({
    language: "robotframework",
    scheme: "file",
    pattern: "**/*." + ext,
  }),
);
export async function writable(doc: v.TextDocument) {
  if (
    doc.isClosed ||
    doc.uri.scheme !== "file" ||
    !v.extensions.getExtension("d-biehl.robotcode")?.isActive ||
    !v.workspace.fs.isWritableFileSystem(doc.uri.scheme)
  )
    return false;
  try {
    return !(
      (await v.workspace.fs.stat(doc.uri)).permissions! &
      v.FilePermission.Readonly
    );
  } catch {
    return false;
  }
}
type Choice = {
  uri: string;
  version: number;
  line: number;
  generation: number;
  id: string;
  revision: number;
  stamp: string;
  name: string;
};
const command = "robotclaude.applyImport";

export function registerFixes(context: v.ExtensionContext, lookup: Lookup) {
  async function options(
    doc: v.TextDocument,
    line: number,
    diagnostics: readonly v.Diagnostic[],
    token?: v.CancellationToken,
  ) {
    const version = doc.version,
      uri = doc.uri.toString();
    if (!diagnostics.some(keywordMissing) || !(await writable(doc))) return [];
    const result = await lookup(doc, { method: "fix", line }, token);
    const call = result?.call;
    if (!call) return [];
    const range = new v.Range(line, call.start, line, call.end);
    const matches = (d: v.Diagnostic) =>
      isMissing(d, uri, doc.uri.toString(), range);
    if (!diagnostics.some(matches)) return [];

    if (
      !result ||
      doc.version !== version ||
      !v.languages.getDiagnostics(doc.uri).some(matches)
    )
      return [];
    return result.items.flatMap((item) => {
      const edit = item.edit;
      if (!edit) return [];
      const choice: Choice = {
        uri,
        version,
        line,
        generation: result.generation,
        id: item.id,
        revision: item.revision,
        stamp: result.stamp,
        name: call.name,
      };
      const action = new v.CodeAction(
        "Import " + item.kind + " · " + edit.label,
        v.CodeActionKind.QuickFix,
      );
      action.command = { title: action.title, command, arguments: [choice] };
      action.diagnostics = diagnostics.filter(matches);
      return [{ action, choice, edit, catalog: result.catalog }];
    });
  }
  context.subscriptions.push(
    v.languages.registerCodeActionsProvider(
      selector,
      {
        async provideCodeActions(doc, range, ctx, token) {
          const result = await options(
            doc,
            range.start.line,
            ctx.diagnostics,
            token,
          );
          return token.isCancellationRequested
            ? []
            : result.map((r) => r.action);
        },
      },
      { providedCodeActionKinds: [v.CodeActionKind.QuickFix] },
    ),
    v.commands.registerCommand(command, async (selected: Choice) => {
      const editor = v.window.activeTextEditor;
      if (!editor || !selected) return false;
      const doc = editor.document;
      if (
        doc.uri.toString() !== selected.uri ||
        doc.version !== selected.version
      )
        return false;
      const choices = await options(
        doc,
        selected.line,
        v.languages.getDiagnostics(doc.uri),
      );
      const current = choices.find(
        ({ choice }) =>
          choice.stamp === selected.stamp &&
          choice.id === selected.id &&
          choice.name === selected.name &&
          choice.generation === selected.generation &&
          choice.revision === selected.revision,
      );
      if (
        !current ||
        current.catalog.generation !== selected.generation ||
        v.window.activeTextEditor !== editor ||
        doc.version !== selected.version
      )
        return false;
      const { offset, text } = current.edit;
      try {
        return await editor.edit((builder) =>
          builder.insert(doc.positionAt(offset), text),
        );
      } catch {
        return false;
      }
    }),
  );
}
