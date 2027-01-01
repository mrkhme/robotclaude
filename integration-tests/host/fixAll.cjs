const v = require("vscode"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { waitFor, dryRun } = require("./fixes.cjs");
const run = v.commands.executeCommand;
const pause = () => new Promise((resolve) => setTimeout(resolve, 750));
const folder = v.workspace.workspaceFolders[0],
  root = folder.uri.fsPath;
const { cliProposal } = require("./cliProposal.cjs");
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
async function applied(pending, doc, expected, left) {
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
  test("Ctrl+. en opdrachtenpalet, volledige suite, direct toepassen en Undo", async () => {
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
    await applied(pending, doc, expected, 0);
    await waitFor(
      () =>
        v.window.activeTextEditor?.document === doc &&
        missing(doc).length === 2,
    );
    await applied(run(id), doc, expected, 0);
  });
  test("gedeeltelijk herstel zonder bevestiging", async () => {
    const text = start + calls + "    Unknown One\n    Unknown Two\n";
    const doc = await open("partial.robot", text, 4);
    await applied(run(id), doc, head + auth + lib + "\n" + text, 2);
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
      manifest.menus[submenu.submenu].map((m) => m.command ?? m.submenu),
      [
        id,
        "robotclaude.fixAllBroken",
        "robotclaude.fixAllUnused",
        "robotclaude.fixAllImports",
        "robotclaude.inspectImports",
        "robotclaude.convert",
        "robotclaude.graph",
      ],
    );
    const pending = run(id, doc.uri);
    await pause();
    await run("workbench.action.quickOpenSelectNext");
    await run("workbench.action.acceptSelectedQuickOpenItem");
    await applied(pending, doc, head + auth + "\n" + text, 0);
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
      await applied(run(id, doc.uri), doc, expected, 0);
    } finally {
      await config.update(setting, previous, v.ConfigurationTarget.Workspace);
      fs.writeFileSync(file, original);
    }
  });
  test("vier opdrachten, eenmalige controle en Undo", async () => {
    const setting = "unusedImports.enabled";
    const old = config.inspect(setting).workspaceValue;
    const moved = "Resource    old/auth.resource\n";
    const idle = "Library    String\n";
    const body = start + calls;
    try {
      await config.update(setting, false, v.ConfigurationTarget.Workspace);
      for (const [suffix, before, expected] of [
        ["", moved + idle, auth + idle + lib],
        ["Broken", moved + idle, auth + idle],
        ["Unused", auth + idle, auth],
        ["Imports", moved + idle, auth + lib],
      ]) {
        const text = head + before + body;
        const doc = await open(
          "variants" + suffix + ".robot",
          text,
          before.startsWith(moved) ? 2 : 1,
        );
        const options = {
          "": ["--missing"],
          Broken: ["--broken"],
          Unused: ["--unused"],
          Imports: [],
        };
        const { edit } = cliProposal(doc, ...options[suffix]);
        const proposed =
          text.slice(0, edit.offset) +
          edit.text +
          text.slice(edit.offset + (edit.length ?? 0));
        assert.equal(await run(id + suffix), true, suffix);
        assert.equal(doc.getText(), proposed, suffix);
        assert.equal(doc.getText(), head + expected + body, suffix);
        await waitFor(
          () => missing(doc).length === (expected.includes(lib) ? 0 : 1),
        );
        await run("undo");
        assert.equal(doc.getText(), text);
      }
    } finally {
      await config.update(setting, old, v.ConfigurationTarget.Workspace);
    }
  });
  test("conflict herzien, overslaan of annuleren", async () => {
    const text = start + "    Reset Account\n" + calls;
    const doc = await open("conflict.robot", text, 3);
    const accept = async (next = false) => {
      await pause();
      await waitFor(() => v.window.state.focused);
      if (next) await run("workbench.action.quickOpenSelectNext");
      await run("workbench.action.acceptSelectedQuickOpenItem");
    };
    await waitFor(() => v.window.state.focused);
    const escape = run(id);
    await pause();
    await pause();
    await run("workbench.action.closeQuickOpen");
    assert.equal(await escape, false);
    assert.equal(doc.getText(), text);
    await run("workbench.action.focusActiveEditorGroup");
    await waitFor(
      () =>
        v.window.state.focused && v.window.activeTextEditor?.document === doc,
    );
    const retry = run(id);
    await accept();
    await accept();
    await accept(true);
    await applied(retry, doc, head + auth + lib + "\n" + text, 0);
    await waitFor(() => missing(doc).length === 3);
    const skip = run(id);
    await accept();
    await accept(true);
    await applied(
      skip,
      doc,
      head + "Resource    ../resources/admin.resource\n" + lib + "\n" + text,
      1,
    );
  });
  test("bron verdwijnt tijdens selectie", async () => {
    const source = path.join(root, "resources/disappear.resource");
    fs.writeFileSync(
      source,
      "*** Keywords ***\nReset Account\n    No Operation\n",
      { flag: "wx" },
    );
    const text = start + "    Reset Account\n    Unknown Example\n";
    const doc = await open("stale-all.robot", text, 2);
    await waitFor(async () => {
      const actions = await run(
        "vscode.executeCodeActionProvider",
        doc.uri,
        doc.lineAt(2).range,
      );
      return actions.some((a) => a.title.includes("disappear.resource"));
    });
    const pending = run(id);
    await pause();
    fs.unlinkSync(source);
    await pause();
    await run("workbench.action.acceptSelectedQuickOpenItem");
    assert.equal(await pending, false);
    assert.equal(doc.getText(), text);
  });
});
