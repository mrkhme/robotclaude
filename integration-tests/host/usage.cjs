// Exercise save participants before fixtures with intentionally incomplete graphs.
require("./automatic.cjs");
const v = require("vscode"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { waitFor, dryRun } = require("./fixes.cjs");
const run = v.commands.executeCommand;
const pause = () => new Promise((r) => setTimeout(r, 650));
suite("Importcontrole", () =>
  test("schakelaar, overzicht, direct verwijderen, onzekerheid en Undo", async () => {
    const folder = v.workspace.workspaceFolders[0];
    const config = v.workspace.getConfiguration("robotclaude", folder.uri);
    const setting = "unusedImports.enabled";
    const previous = config.inspect("libraries").workspaceValue;
    const toggle = (value) =>
      config.update(setting, value, v.ConfigurationTarget.Workspace);
    const file = path.join(folder.uri.fsPath, "tests/usage.robot");
    const row = "Resource    ../resources/auth.resource";
    const original = [
      "*** Settings ***",
      "# behouden",
      row,
      "Resource    ../resources/session.resource",
      "",
      "*** Test Cases ***",
      "Example",
      "    Start Session",
      "",
    ].join("\r\n");
    fs.writeFileSync(file, original, { flag: "wx" });
    const doc = await v.workspace.openTextDocument(file);
    const editor = await v.window.showTextDocument(doc);
    const diagnostics = () =>
      v.languages
        .getDiagnostics(doc.uri)
        .filter((d) => d.source === "RobotClaude");
    const action = async () =>
      (
        await run(
          "vscode.executeCodeActionProvider",
          doc.uri,
          doc.lineAt(2).range,
        )
      ).find((a) => a.command?.command === "robotclaude.removeImport")?.command;
    const apply = (c) => run(c.command, ...c.arguments);
    assert.equal(config.get(setting), true);
    try {
      const warning = await waitFor(() => diagnostics()[0]);
      assert.equal(warning.code, "ImportUnused", warning.message);
      assert.match(warning.message, /Initialisatie/);
      assert.equal(warning.range.start.line, 2);
      assert.equal(diagnostics().length, 1);
      const old = await waitFor(action);
      const overview = run("robotclaude.inspectImports");
      await pause();
      await run("workbench.action.closeQuickOpen");
      await overview;
      assert.equal(doc.getText(), original);
      await toggle(false);
      await waitFor(() => !diagnostics().length);
      assert.equal(await apply(old), false);
      assert.equal(await action(), undefined);
      await toggle(true);
      await waitFor(action);
      await editor.edit((b) =>
        b.replace(doc.lineAt(7).range, "    Run Keyword    Start Session"),
      );
      const uncertain = await waitFor(action);
      assert.match(uncertain.title, /gebruik onzeker/);
      assert.deepEqual(diagnostics(), []);
      await run("undo");
      assert.equal(doc.getText(), original);
      const stale = await waitFor(action);
      const source = path.join(folder.uri.fsPath, "resources/auth.resource");
      const before = fs.readFileSync(source, "utf8");
      fs.appendFileSync(source, "\n# gewijzigd\n");
      assert.equal(await apply(stale), false);
      assert.equal(doc.getText(), original);
      const current = await waitFor(async () => {
        const command = await action();
        return (
          command && command.arguments[3] !== stale.arguments[3] && command
        );
      });
      assert.equal(await apply(current), true);
      assert.equal(doc.getText(), original.replace(row + "\r\n", ""));
      assert.equal(fs.readFileSync(file, "utf8"), original);
      assert.equal(fs.readFileSync(source, "utf8"), before + "\n# gewijzigd\n");
      dryRun("usage.robot", doc.getText());
      assert.ok(v.window.state.focused);
      await run("undo");
      assert.ok(v.window.state.focused);
      assert.equal(doc.getText(), original);
      fs.writeFileSync(source, before);
      await config.update(
        "libraries",
        [{ name: "Collections", libdoc: "Collections.json" }],
        v.ConfigurationTarget.Workspace,
      );
      const library = "Library    Collections";
      await editor.edit((b) => b.replace(doc.lineAt(2).range, library));
      const libraryAction = await waitFor(action);
      assert.equal(await apply(libraryAction), true);
      assert.equal(doc.getText(), original.replace(row + "\r\n", ""));
      await run("undo");
      assert.equal(doc.getText(), original.replace(row, library));
      const broken = "Library    Browser";
      await editor.edit((b) => b.replace(doc.lineAt(2).range, broken));
      await waitFor(() =>
        v.languages
          .getDiagnostics(doc.uri)
          .some(
            (d) =>
              d.source === "robotcode" &&
              (d.code?.value ?? d.code) === "LibraryNotFound" &&
              d.range.start.line === 2,
          ),
      );
      const removeBroken = await waitFor(action);
      assert.deepEqual(diagnostics(), []);
      assert.equal(await apply(removeBroken), true);
      assert.equal(doc.getText(), original.replace(row + "\r\n", ""));
      await run("undo");
      assert.equal(doc.getText(), original.replace(row, broken));
    } finally {
      if (v.window.activeTextEditor?.document === doc)
        await run("workbench.action.revertAndCloseActiveEditor");
      await run("workbench.action.closeQuickOpen");
      await toggle(undefined);
      await config.update(
        "libraries",
        previous,
        v.ConfigurationTarget.Workspace,
      );
    }
  }),
);
