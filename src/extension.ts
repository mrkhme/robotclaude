import { registerMarkdown } from "./markdown";
import { registerDependencies } from "./dependencies";
import { bridge } from "./bridge";
import { registerCompletion } from "./completion";
import { registerRepair } from "./repair";
import { registerFixes } from "./fixes";
import * as v from "vscode";
import { status } from "./status";
import { registerReview } from "./review";
import { registerFixAll } from "./fixAll";

export function activate(context: v.ExtensionContext) {
  const core = bridge(context);
  registerDependencies(context, core);
  const { lookup } = core;
  context.subscriptions.push(
    v.commands.registerCommand("robotclaude.catalog", async () => {
      const doc = v.window.activeTextEditor?.document;
      const r = doc && (await lookup(doc, { method: "catalog" }));
      const message = r
        ? [
            ...new Set([
              ...r.items.map((i) => i.path),
              ...r.reasons,
              ...(r.notes ?? []),
            ]),
          ].join(" · ") || "Geen importeerbare bronnen"
        : await core.status();
      void v.window.showInformationMessage(message);
      return message;
    }),
  );
  registerMarkdown(context, core);
  registerFixes(context, lookup);
  registerRepair(context, lookup);
  registerFixAll(context, lookup);
  registerCompletion(context, lookup);
  registerReview(context, core);
  let observed = false;
  function refresh() {
    observed = v.languages
      .getDiagnostics()
      .some(([, diagnostics]) =>
        diagnostics.some((d) => d.source === "robotcode"),
      );
  }
  refresh();
  context.subscriptions.push(
    v.extensions.onDidChange(refresh),
    v.languages.onDidChangeDiagnostics(({ uris }) => {
      observed ||= uris.some((uri) =>
        v.languages.getDiagnostics(uri).some((d) => d.source === "robotcode"),
      );
    }),
    v.commands.registerCommand("robotclaude.status", async () => {
      const rc = v.extensions.getExtension("d-biehl.robotcode");
      const message =
        status(
          context.extension.packageJSON.version,
          rc && {
            version: rc.packageJSON.version,
            active: rc.isActive,
            observed,
          },
        ) +
        " · " +
        (await core.status());
      void v.window.showInformationMessage(message);
      return message;
    }),
  );
}
