const v = require("vscode"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { waitFor, missing, dryRun } = require("./fixes.cjs");
const { preview } = require("../../dist/preview.cjs");
const run = v.commands.executeCommand;
suite("Preview", () =>
  test("annuleren, sluiten, wisselen, bevestigen en Undo", async () => {
    const file = path.join(
      v.workspace.workspaceFolders[0].uri.fsPath,
      "tests/preview.robot",
    );
    const start = "*** Test Cases ***\nExample\n";
    const paste = "    Start Session\n    Log In As Customer\n";
    const imports =
      "*** Settings ***\nResource    ../resources/session.resource\nResource    ../resources/auth.resource\n\n";
    fs.writeFileSync(file, start, { flag: "wx" });
    const doc = await v.workspace.openTextDocument(file);
    const editor = await v.window.showTextDocument(doc);
    await editor.edit((b) => b.insert(doc.lineAt(2).range.start, paste));
    const before = doc.getText(),
      after = imports + before;
    await waitFor(() => missing(doc));
    for (const cmd of [
      "robotclaude.cancelConversion",
      "workbench.action.closeActiveEditor",
      "switch",
      "robotclaude.confirmConversion",
    ]) {
      await v.window.showTextDocument(doc);
      const pending = preview(doc, after, {
        target: v.Uri.file(file + ".md"),
        note: "",
      });
      await waitFor(async () =>
        (await v.commands.getCommands()).includes(
          "robotclaude.confirmConversion",
        ),
      );
      const diff = v.window.tabGroups.activeTabGroup.activeTab.input;
      assert.ok(diff instanceof v.TabInputTextDiff);
      assert.equal(
        (await v.workspace.openTextDocument(diff.modified)).getText(),
        after,
      );
      assert.equal(
        (await v.workspace.openTextDocument(diff.original)).getText(),
        before,
      );
      if (cmd === "switch") await v.window.showTextDocument(doc);
      else await run(cmd);
      assert.equal(await pending, cmd === "robotclaude.confirmConversion");
      assert.equal(doc.getText(), before);
    }
    const target = await v.window.showTextDocument(doc);
    assert.ok(await target.edit((b) => b.insert(doc.positionAt(0), imports)));
    assert.equal(doc.getText(), after);
    dryRun("preview.robot", after);
    assert.ok(v.window.state.focused);
    await run("undo");
    assert.equal(doc.getText(), before);
    assert.equal(fs.readFileSync(file, "utf8"), start);
    await run("workbench.action.revertAndCloseActiveEditor");
  }),
);
