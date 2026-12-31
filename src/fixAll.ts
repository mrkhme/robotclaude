import * as v from "vscode";
import { selector, writable } from "./fixes";
import { repairAll, missingResource } from "./repair";
import { preview } from "./preview";
import { selectImports } from "./selectImports";
import { keywordMissing } from "./status";
import type { Lookup } from "./bridge";

const command = "robotclaude.fixAll";
function stop(reason: string) {
  void v.window.showInformationMessage("RobotClaude · " + reason);
  return false;
}
const stale = () => stop("Het voorstel is verlopen. Start Fix All opnieuw.");

async function fixAll(lookup: Lookup, requested?: v.Uri, expected?: number) {
  const doc = v.window.activeTextEditor?.document;
  if (
    !doc ||
    !v.languages.match(selector, doc) ||
    (requested && requested.toString() !== doc.uri.toString())
  )
    return stop("Open een lokaal Robot Framework-bestand.");
  const version = doc.version,
    text = doc.getText();
  if (expected !== undefined && expected !== version) return stale();
  if (!(await writable(doc)))
    return stop("Controleer RobotCode en de schrijfrechten van het bestand.");
  if (v.languages.getDiagnostics(doc.uri).some(missingResource))
    return repairAll(doc, lookup);
  const read = () =>
    v.languages
      .getDiagnostics(doc.uri)
      .filter(keywordMissing)
      .map(({ range: { start, end } }) => [
        start.line,
        start.character,
        end.line,
        end.character,
      ]);
  const ranges = read();
  const choices = new Map<string, string | null>();
  const fetchPlan = () =>
    lookup(doc, {
      method: "batch",
      ranges,
      choices: Object.fromEntries(choices),
    });
  const base = await fetchPlan();
  if (!base)
    return stop("Geen actuele catalogus. Controleer RobotClaude: Status.");
  const { skipped } = base;
  const valid = () =>
    !doc.isClosed &&
    doc.version === version &&
    v.window.activeTextEditor?.document === doc &&
    base.catalog.generation === base.generation &&
    JSON.stringify(read()) === JSON.stringify(ranges);
  if (!valid()) return stale();
  const plan = async () => {
    if (!valid()) return;
    const result = choices.size ? await fetchPlan() : base;
    if (result?.stamp === base.stamp && valid()) return result;
  };
  const selection = await selectImports(plan, choices, skipped);
  if (!selection) return false;
  if (!valid()) return stale();
  if (!selection.edit) {
    const notes = selection.groups
      .filter((g) => g.reason)
      .map((g) => g.name + " · regel " + g.lines.join(", ") + " · " + g.reason);
    return stop(
      ["Geen veilige imports geselecteerd.", ...notes, ...skipped].join(" "),
    );
  }
  const { offset, text: insert } = selection.edit;
  if (
    !(await preview(doc, text.slice(0, offset) + insert + text.slice(offset)))
  )
    return false;
  if (doc.isClosed || doc.version !== version) return stale();
  const editor = await v.window.showTextDocument(doc);
  const latest = await fetchPlan();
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
    JSON.stringify(latest.edit) !== JSON.stringify(selection.edit)
  )
    return stale();
  return (
    (await editor.edit((b) => b.insert(doc.positionAt(offset), insert))) ||
    stale()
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
    v.commands.registerCommand(
      command,
      async (uri?: v.Uri, version?: number) => {
        if (busy) return stop("Rond de openstaande importkeuze eerst af.");
        busy = true;
        try {
          return await fixAll(lookup, uri, version);
        } catch {
          return stop(
            "Herstel mislukt. Controleer het bestand en probeer opnieuw.",
          );
        } finally {
          busy = false;
        }
      },
    ),
  );
}
