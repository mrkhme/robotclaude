import * as v from "vscode";
import { selector, writable } from "./fixes";
import { diagnostics, selectRepairs, missingResource } from "./repair";
import { selectImports } from "./selectImports";
import { keywordMissing } from "./status";
import { applyFixAll } from "./review";
import type { Lookup } from "./bridge";

const command = "robotclaude.fixAll";
const variants = [
  [command, "missing"],
  ["robotclaude.fixAllBroken", "broken"],
  ["robotclaude.fixAllUnused", "unused"],
  ["robotclaude.fixAllImports", "all"],
] as const;
function stop(reason: string) {
  void v.window.showInformationMessage("RobotClaude · " + reason);
  return false;
}
const stale = () => stop("Het voorstel is verlopen. Start Fix All opnieuw.");

async function fixAll(
  lookup: Lookup,
  variant: (typeof variants)[number][1],
  requested?: v.Uri,
  expected?: number,
) {
  const doc = v.window.activeTextEditor?.document;
  if (
    !doc ||
    !v.languages.match(selector, doc) ||
    (requested && requested.toString() !== doc.uri.toString())
  )
    return stop("Open een lokaal Robot Framework-bestand.");
  const version = doc.version;
  if (expected !== undefined && expected !== version) return stale();
  if (!(await writable(doc)))
    return stop("Controleer RobotCode en de schrijfrechten van het bestand.");
  const snapshot = diagnostics(doc);
  const choices = new Map<string, string | null>();
  let selected: Record<string, string[]> = {};
  const fetchPlan = (refresh = false) =>
    lookup(doc, {
      method: "batch",
      variant,
      selected,
      ...(refresh ? { refresh: true } : {}),
      ...snapshot,
      choices: Object.fromEntries(choices),
    });
  const base = await fetchPlan();
  if (!base)
    return stop("Geen actuele catalogus. Controleer RobotClaude: Status.");

  const valid = () =>
    !doc.isClosed &&
    doc.version === version &&
    v.window.activeTextEditor?.document === doc &&
    base.catalog.generation === base.generation &&
    JSON.stringify(diagnostics(doc)) === JSON.stringify(snapshot);
  if (!valid()) return stale();
  const repairs = await selectRepairs(base);
  if (!valid()) return stale();
  if (!repairs) return false;
  selected = repairs;
  const plan = async () => {
    if (!valid()) return;
    const result = choices.size || base.rows.length ? await fetchPlan() : base;
    if (result?.stamp === base.stamp && valid()) return result;
  };
  const selection = await selectImports(plan, choices);
  if (!valid()) return stale();
  if (!selection) return false;
  if (selection.pending.length) return stale();
  if (!selection.edit)
    return selection.reasons.length
      ? stop(selection.reasons.join(" · "))
      : false;
  const { offset, length = 0, text: insert } = selection.edit;
  const editor = v.window.activeTextEditor;
  if (!editor || !valid()) return stale();
  const latest = await fetchPlan(true);
  if (
    !latest ||
    latest.catalog !== base.catalog ||
    latest.target !== base.target ||
    !(await writable(doc)) ||
    !valid()
  )
    return stale();
  if (
    latest.stamp !== base.stamp ||
    latest.pending.length ||
    JSON.stringify(latest.reasons) !== JSON.stringify(selection.reasons) ||
    JSON.stringify(latest.edit) !== JSON.stringify(selection.edit)
  )
    return stale();
  return (
    (await applyFixAll(editor, (b) =>
      b.replace(
        new v.Range(doc.positionAt(offset), doc.positionAt(offset + length)),
        insert,
      ),
    )) || stale()
  );
}

export function registerFixAll(context: v.ExtensionContext, lookup: Lookup) {
  let busy = false;
  context.subscriptions.push(
    v.languages.registerCodeActionsProvider(
      selector,
      {
        provideCodeActions(doc, range, ctx) {
          const diagnostics = ctx.diagnostics.filter(
            (d) => keywordMissing(d) || missingResource(d),
          );
          if (!diagnostics.length) return [];
          const action = new v.CodeAction(
            "Fix All Missing Imports",
            v.CodeActionKind.QuickFix,
          );
          action.command = {
            title: action.title,
            command,
            arguments: [doc.uri, doc.version],
          };
          action.diagnostics = diagnostics;
          return [action];
        },
      },
      { providedCodeActionKinds: [v.CodeActionKind.QuickFix] },
    ),
    ...variants.map(([id, variant]) =>
      v.commands.registerCommand(id, async (uri?: v.Uri, version?: number) => {
        if (busy) return stop("Rond de openstaande importkeuze eerst af.");
        busy = true;
        try {
          return await fixAll(lookup, variant, uri, version);
        } catch {
          return stop(
            "Herstel mislukt. Controleer het bestand en probeer opnieuw.",
          );
        } finally {
          busy = false;
        }
      }),
    ),
  );
}
