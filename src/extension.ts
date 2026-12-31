import { bridge } from "./bridge";
import { registerCompletion } from "./completion";
import { registerFixes } from "./fixes";
import { workspaceIndex } from "./workspace";
import * as v from "vscode";
import { status } from "./status";
import { registerReview } from "./review";
import { registerFixAll } from "./fixAll";

export function activate(context: v.ExtensionContext) {
  const lookup = workspaceIndex(context);
  registerFixes(context, lookup);
  registerFixAll(context, lookup);
  registerCompletion(context, lookup);
  const core = bridge(context);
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
