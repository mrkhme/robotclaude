import * as v from "vscode";
import { status } from "./status";
export function activate(context: v.ExtensionContext) {
  context.subscriptions.push(
    v.commands.registerCommand("robotclaude.status", () => {
      const message = status(context.extension.packageJSON.version);
      void v.window.showInformationMessage(message);
      return message;
    }),
  );
}
