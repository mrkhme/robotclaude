const v = require("vscode"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
suite("Bronnen", () =>
  test("catalogus en buffers", async () => {
    const root = v.workspace.workspaceFolders[0].uri.fsPath;
    const show = async (file) =>
      v.window.showTextDocument(
        await v.workspace.openTextDocument(path.join(root, file)),
        { preview: false },
      );
    const target = await show("tests/demo.robot");
    const config = v.workspace.getConfiguration(
      "robotclaude",
      target.document.uri,
    );
    async function check(pattern) {
      let msg;
      for (let i = 0; i < 30; i++) {
        msg = await v.commands.executeCommand("robotclaude.catalog");
        if (pattern.test(msg)) return;
        await wait(150);
      }
      assert.match(msg, pattern);
    }
    for (const libdoc of ["missing.json", "Collections.json"]) {
      await config.update(
        "libraries",
        [{ name: "Collections", libdoc }],
        v.ConfigurationTarget.Workspace,
      );
      await check(
        libdoc === "missing.json"
          ? /ontbreekt|ongeldig|onleesbaar|missing|fout/i
          : /\bCollections\b/,
      );
    }
    await check(/resources\/auth.resource/);
    const file = "buffer.resource";
    fs.writeFileSync(
      path.join(root, file),
      "*** Keywords ***\nUnique Local\n    No Operation\n",
    );
    await check(/buffer.resource/);
    const ed = await show(file);
    await ed.edit((b) =>
      b.replace(ed.document.lineAt(1).range, "Check Connection"),
    );
    await v.window.showTextDocument(target.document);
    await wait(300);
    await check(/^(?!.*buffer.resource).*auth.resource/);
    await show(file);
    await v.commands.executeCommand(
      "workbench.action.revertAndCloseActiveEditor",
    );
    await v.window.showTextDocument(target.document);
    await check(/buffer.resource/);
    fs.unlinkSync(path.join(root, file));
    await wait(400);
    await check(/^(?!.*buffer.resource).*auth.resource/);
    await config.update(
      "libraries",
      undefined,
      v.ConfigurationTarget.Workspace,
    );
  }),
);

suite("Standaardcatalogus", () =>
  test("Collections zonder configuratie en vernieuwen", async () => {
    const run = v.commands.executeCommand;
    const { actions, apply } = require("./fixes.cjs");
    const dest = path.join(
      v.workspace.workspaceFolders[0].uri.fsPath,
      "tests",
      "automatic.robot",
    );
    const original =
      "*** Test Cases ***\nExample\n    ${items}=    Create List\n    Append To List    ${items}    ok\n    Log    ok";
    fs.writeFileSync(dest, original, { flag: "wx" });
    const doc = await v.workspace.openTextDocument(dest);
    await v.window.showTextDocument(doc);
    const choice = async () =>
      (await actions(doc)).find(
        (a) => a.title === "Import Library · Collections",
      );
    const previous = await choice();
    assert.ok(previous);
    assert.match(
      await run("robotclaude.refreshCatalog"),
      /Robot Framework 7.5.1/,
    );
    assert.equal(await apply(previous), false);
    assert.equal(doc.getText(), original);
    await apply(await choice());
    assert.equal(
      doc.getText(),
      "*** Settings ***\nLibrary    Collections\n\n" + original,
    );
    await run("undo");
    assert.equal(doc.getText(), original);
  }),
);
