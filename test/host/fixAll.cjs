const v = require("vscode"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { waitFor, dryRun } = require("./fixes.cjs");
const run = v.commands.executeCommand;
const pause = () => new Promise((resolve) => setTimeout(resolve, 750));
const folder = v.workspace.workspaceFolders[0],
  root = folder.uri.fsPath;
const id = "robotclaude.fixAll";
const config = v.workspace.getConfiguration("robotclaude", folder.uri);
const lib = "Library    Collections\n";
const auth = "Resource    ../resources/auth.resource\n";
const head = "*** Settings ***\n";
const start = "*** Test Cases ***\nExample\n";
const calls =
  "    Log In As Customer\n    ${items}=    Create List\n    Append To List    ${items}    ok\n";
const missing = (doc) =>
  v.languages
    .getDiagnostics(doc.uri)
    .filter(
      (d) =>
        d.source === "robotcode" &&
        (d.code?.value ?? d.code) === "KeywordNotFound",
    );
async function open(file, body, n) {
  const dest = path.join(root, "tests", file);
  fs.writeFileSync(dest, body, { flag: "wx" });
  const doc = await v.workspace.openTextDocument(dest);
  await v.window.showTextDocument(doc);
  await waitFor(() => missing(doc).length === n);
  assert.equal(doc.getText(), body);
  return doc;
}
async function checkDiff(expected) {
  await waitFor(async () =>
    (await v.commands.getCommands()).includes("robotclaude.confirmImports"),
  );
  const diff = v.window.tabGroups.activeTabGroup.activeTab.input;
  assert.ok(diff instanceof v.TabInputTextDiff);
  assert.equal(
    (await v.workspace.openTextDocument(diff.modified)).getText(),
    expected,
  );
}
async function confirm(pending, doc, expected, left) {
  await Promise.race([
    checkDiff(expected),
    pending.then(() => assert.fail("Geen preview voor " + doc.fileName)),
  ]);
  await run("robotclaude.confirmImports");
  assert.equal(await pending, true);
  assert.equal(doc.getText(), expected);
  await waitFor(() => missing(doc).length === left);
  if (!left) dryRun(path.basename(doc.fileName), expected);
  const original = fs.readFileSync(doc.fileName, "utf8");
  assert.ok(v.window.state.focused);
  await run("undo");
  assert.equal(doc.getText(), original);
}
suite("Fix All", () => {
  const previous = config.inspect("libraries").workspaceValue;
  suiteSetup(() =>
    config.update(
      "libraries",
      [{ name: "Collections", libdoc: "Collections.json" }],
      v.ConfigurationTarget.Workspace,
    ),
  );
  suiteTeardown(async () => {
    await run("workbench.action.closeQuickOpen");
    await config.update("libraries", previous, v.ConfigurationTarget.Workspace);
  });
  test("Ctrl+. en opdrachtenpalet, volledige suite, annuleren en Undo", async () => {
    const text = start + calls;
    const doc = await open("all.robot", text, 2);
    const expected = head + auth + lib + "\n" + text;
    const actions = await run(
      "vscode.executeCodeActionProvider",
      doc.uri,
      missing(doc)[0].range,
    );
    const action = actions.find((a) => a.command?.command === id).command;
    const pending = run(action.command, ...action.arguments);
    await checkDiff(expected);
    await run("robotclaude.cancelImports");
    assert.equal(await pending, false);
    assert.equal(doc.getText(), text);
    await waitFor(
      () =>
        v.window.activeTextEditor?.document === doc &&
        missing(doc).length === 2,
    );
    await confirm(run(id), doc, expected, 0);
  });
  test("gedeeltelijk herstel en Escape", async () => {
    const text = start + calls + "    Unknown One\n    Unknown Two\n";
    const doc = await open("partial.robot", text, 4);
    const first = run(id);
    await pause();
    await run("workbench.action.closeQuickOpen");
    assert.equal(await first, false);
    const pending = run(id);
    await pause();
    await run("workbench.action.acceptSelectedQuickOpenItem");
    await confirm(pending, doc, head + auth + lib + "\n" + text, 2);
  });
  test("bronkeuze, submenu en resource", async () => {
    const text = "*** Keywords ***\nChild Action\n    Reset Account\n";
    const doc = await open("all.resource", text, 1);
    const manifest = v.extensions.getExtension("robotclaude.robotclaude")
      .packageJSON.contributes;
    const submenu = manifest.menus["editor/context"].find(
      (m) => m.submenu === "robotclaude.imports",
    );
    assert.deepEqual(
      manifest.menus[submenu.submenu].map((m) => m.command),
      [
        id,
        "robotclaude.inspectImports",
        "robotclaude.convert",
        "robotclaude.impact",
        "robotclaude.outgoing",
      ],
    );
    const pending = run(id, doc.uri);
    await pause();
    await run("workbench.action.quickOpenSelectNext");
    await run("workbench.action.acceptSelectedQuickOpenItem");
    await pause();
    await run("workbench.action.acceptSelectedQuickOpenItem");
    await confirm(pending, doc, head + auth + "\n" + text, 0);
  });
  test("ongewijzigde demo bij opslaan en herstel met importcontrole aan", async () => {
    const setting = "unusedImports.enabled";
    const previous = config.inspect(setting).workspaceValue;
    const file = path.join(root, "tests/demo.robot");
    const original = fs.readFileSync(file, "utf8");
    const doc = await v.workspace.openTextDocument(file);
    const editor = await v.window.showTextDocument(doc);
    try {
      await config.update(setting, true, v.ConfigurationTarget.Workspace);
      const extra =
        "    Log In As Customer\n    Append To List    ${items}    ok\n";
      await editor.edit((b) =>
        b.insert(doc.positionAt(original.length), extra),
      );
      const pasted = doc.getText();
      await doc.save();
      await waitFor(() => missing(doc).length === 2);
      assert.equal(doc.getText(), pasted);
      const eol = doc.eol === v.EndOfLine.CRLF ? "\r\n" : "\n";
      const expected = pasted.replace(
        eol + eol,
        eol + (auth + lib).replaceAll("\n", eol) + eol,
      );
      await confirm(run(id, doc.uri), doc, expected, 0);
    } finally {
      await config.update(setting, previous, v.ConfigurationTarget.Workspace);
      fs.writeFileSync(file, original);
    }
  });
  test("bron verdwijnt tijdens preview", async () => {
    const source = path.join(root, "resources/disappear.resource");
    fs.writeFileSync(
      source,
      "*** Keywords ***\nTemporary Action\n    No Operation\n",
      { flag: "wx" },
    );
    const text = start + "    Temporary Action\n";
    const doc = await open("stale-all.robot", text, 1);
    await pause();
    const pending = run(id);
    await checkDiff(
      head + "Resource    ../resources/disappear.resource\n\n" + text,
    );
    fs.unlinkSync(source);
    await pause();
    await run("robotclaude.confirmImports");
    assert.equal(await pending, false);
    assert.equal(doc.getText(), text);
  });
});
