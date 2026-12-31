import * as v from "vscode";
import type { Lookup } from "./bridge";
import { selector, writable } from "./fixes";
import { preview } from "./preview";
import { keywordMissing } from "./status";

export function missingResource(d: v.Diagnostic) {
  return (
    d.source === "robotcode" &&
    (typeof d.code === "object" ? d.code.value : d.code) === "ResourceNotFound"
  );
}
function diagnostics(doc: v.TextDocument) {
  const all = v.languages.getDiagnostics(doc.uri);
  const ranges = (check: (d: v.Diagnostic) => boolean) =>
    all
      .filter(check)
      .map(({ range: { start, end } }) => [
        start.line,
        start.character,
        end.line,
        end.character,
      ])
      .sort((a, b) => a[0] - b[0]);
  return { broken: ranges(missingResource), ranges: ranges(keywordMissing) };
}
function request(
  doc: v.TextDocument,
  lookup: Lookup,
  selected: Record<string, string[]> = {},
) {
  return lookup(doc, { method: "repair", ...diagnostics(doc), selected });
}
type Snapshot = { version: number; stamp: string; diagnostics: string };
const snapshot = (doc: v.TextDocument, stamp: string): Snapshot => ({
  version: doc.version,
  stamp,
  diagnostics: JSON.stringify(diagnostics(doc)),
});
function current(doc: v.TextDocument, s: Snapshot) {
  return (
    !doc.isClosed &&
    doc.version === s.version &&
    JSON.stringify(diagnostics(doc)) === s.diagnostics
  );
}
const command = "robotclaude.repairResource";
export function registerRepair(context: v.ExtensionContext, lookup: Lookup) {
  context.subscriptions.push(
    v.languages.registerCodeActionsProvider(
      selector,
      {
        async provideCodeActions(doc, range, ctx, token) {
          const d = ctx.diagnostics.find(
            (item) => missingResource(item) && item.range.intersection(range),
          );
          if (!d || !(await writable(doc))) return [];
          const before = snapshot(doc, "");
          const result = await request(doc, lookup);
          if (
            !result ||
            token.isCancellationRequested ||
            !current(doc, before) ||
            !result.rows.some((r) => r.line === d.range.start.line)
          )
            return [];
          return result.options
            .filter((o) => o.kind === "Resource")
            .map((o) => {
              const action = new v.CodeAction(
                "Herstel Resource · " + o.path + " · " + o.detail,
                v.CodeActionKind.QuickFix,
              );
              action.diagnostics = [d];
              action.command = {
                command,
                title: action.title,
                arguments: [
                  doc.uri,
                  snapshot(doc, result.stamp),
                  d.range.start.line,
                  o.id,
                ],
              };
              return action;
            });
        },
      },
      { providedCodeActionKinds: [v.CodeActionKind.QuickFix] },
    ),
    v.commands.registerCommand(
      command,
      async (uri: v.Uri, s: Snapshot, line: number, id: string) => {
        const editor = v.window.activeTextEditor;
        const doc = editor?.document;
        if (
          !editor ||
          !doc ||
          doc.uri.toString() !== uri.toString() ||
          !current(doc, s) ||
          !(await writable(doc))
        )
          return false;
        const latest = await request(doc, lookup, { [line]: [id] });
        const cell = v.languages
          .getDiagnostics(doc.uri)
          .find((d) => missingResource(d) && d.range.start.line === line);
        const path = latest?.options.find((o) => o.id === id)?.path;
        if (
          !latest?.after ||
          !cell ||
          !path ||
          latest.stamp !== s.stamp ||
          !current(doc, s) ||
          v.window.activeTextEditor !== editor
        )
          return false;
        return editor.edit((b) => b.replace(cell.range, path));
      },
    ),
  );
}

export async function repairAll(doc: v.TextDocument, lookup: Lookup) {
  const state = snapshot(doc, "");
  const base = await request(doc, lookup);
  if (!base || !current(doc, state)) return false;
  const stop = (reason: string) => {
    void v.window.showInformationMessage("RobotClaude · " + reason);
    return false;
  };
  if (!base.options.some((o) => o.kind === "Resource"))
    return stop(base.reasons.join(" · ") || "Geen veilige vervanging");
  const selected: Record<string, string[]> = {};
  for (const row of base.rows) {
    const chosen = await v.window.showQuickPick(
      [
        { label: "Overslaan", id: "", kindName: "" },
        ...base.options.map((o) => ({
          label: o.kind + " · " + o.path,
          description: o.detail,
          id: o.id,
          kindName: o.kind,
        })),
      ],
      {
        canPickMany: true,
        title: "Regel " + (row.line + 1) + " · " + row.old,
        placeHolder:
          "Selecteer vervangende resources en eventuele extra imports met Spatie. Enter bevestigt.",
      },
    );
    if (!chosen || !current(doc, state)) return false;
    if (chosen.some((c) => !c.id) || !chosen.length) continue;
    selected[row.line] = chosen
      .sort(
        (a, b) =>
          Number(a.kindName === "Library") - Number(b.kindName === "Library"),
      )
      .map((c) => c.id);
  }
  const proposal = await request(doc, lookup, selected);
  if (!proposal || proposal.stamp !== base.stamp || !current(doc, state))
    return false;
  if (!proposal.after)
    return stop(proposal.reasons.join(" · ") || "Geen vervanging gekozen");
  if (!(await preview(doc, proposal.after)) || !current(doc, state))
    return false;
  const editor = await v.window.showTextDocument(doc);
  if (!(await writable(doc))) return false;
  const latest = await request(doc, lookup, selected);
  if (
    !latest ||
    latest.stamp !== base.stamp ||
    latest.after !== proposal.after ||
    !current(doc, state) ||
    editor !== v.window.activeTextEditor
  )
    return false;
  return editor.edit((b) =>
    b.replace(
      new v.Range(doc.positionAt(0), doc.positionAt(doc.getText().length)),
      proposal.after!,
    ),
  );
}
