import * as v from "vscode";
import { batch } from "./batch";
import { selector, writable } from "./fixes";
import { preview } from "./preview";
import { selectImports } from "./selectImports";
import { keywordMissing, missingCalls } from "./status";
import type { Lookup } from "./workspace";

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
  const base = await lookup(doc, "");
  const sources = base?.catalog.sources(base.target);
  if (!base || !sources)
    return stop("Geen actuele catalogus voor dit bestand.");
  const read = () => missingCalls(text, v.languages.getDiagnostics(doc.uri));
  const { calls, skipped, stamp } = read();
  const valid = () =>
    !doc.isClosed &&
    doc.version === version &&
    v.window.activeTextEditor?.document === doc &&
    base.catalog.generation === base.generation &&
    read().stamp === stamp;
  if (!valid()) return stale();
  const choices = new Map<string, string | null>();
  const plan = () => batch(sources, base.target, text, calls, choices);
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
  const latest = await lookup(doc, "");
  if (
    !latest ||
    latest.catalog !== base.catalog ||
    latest.target !== base.target ||
    !(await writable(doc)) ||
    !valid()
  )
    return stale();
  const fresh = latest.catalog.sources(latest.target);
  if (
    !fresh ||
    JSON.stringify(batch(fresh, latest.target, text, calls, choices)) !==
      JSON.stringify(selection)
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
          const diagnostics = ctx.diagnostics.filter(keywordMissing);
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
