const v = require("vscode"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const run = v.commands.executeCommand,
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
const root = v.workspace.workspaceFolders[0].uri.fsPath;
const { dryRun, missing, waitFor } = require("./fixes.cjs");
suite("Completion", () => {
  const cfg = v.workspace.getConfiguration(
    "robotclaude",
    v.workspace.workspaceFolders[0].uri,
  );
  suiteSetup(() =>
    cfg.update(
      "libraries",
      [{ name: "Collections", libdoc: "Collections.json" }],
      v.ConfigurationTarget.Workspace,
    ),
  );
  for (const lib of [false, true])
    for (const settings of [true, false]) {
      const file = "complete-" + lib + "-" + settings + ".robot";
      test(file, async () => {
        const head = settings
          ? "*** Settings ***\nResource    ../resources/session.resource\n\n"
          : "";
        const start =
          head +
          "*** Test Cases ***\nExample\n    ${items}=    Create List\n    ";
        const call = lib ? "Append To List" : "Log In As Customer",
          prefix = lib ? "Append To" : "Log In As",
          args = lib ? "    ${items}    ok" : "";
        const original = start + prefix + args;
        const dest = path.join(root, "tests", file);
        fs.writeFileSync(dest, original);
        const doc = await v.workspace.openTextDocument(dest),
          ed = await v.window.showTextDocument(doc);
        const pos = doc.positionAt(start.length + prefix.length);
        ed.selection = new v.Selection(pos, pos);
        await waitFor(() => missing(doc));
        const list = await run(
          "vscode.executeCompletionItemProvider",
          doc.uri,
          pos,
        );
        const source = lib
          ? "Library · Collections"
          : "Resource · ../resources/auth.resource";
        assert.ok(
          list.items.some(
            (i) => i.label.description === source && i.label.label === call,
          ),
          source,
        );
        await run("editor.action.triggerSuggest");
        await wait(750);
        await run("hideSuggestWidget");
        assert.equal(doc.getText(), original);
        await run("editor.action.triggerSuggest");
        await wait(800);
        await run("acceptSelectedSuggestion");
        await wait(150);
        const row = source.replace(" · ", "    ");
        const expected =
          (settings ? head.trimEnd() : "*** Settings ***") +
          "\n" +
          row +
          "\n\n" +
          start.slice(head.length) +
          call +
          args;
        assert.equal(doc.getText(), expected);
        await waitFor(() => !missing(doc));
        dryRun(file, expected);
        await run("undo");
        assert.equal(doc.getText(), original);
      });
    }
});
