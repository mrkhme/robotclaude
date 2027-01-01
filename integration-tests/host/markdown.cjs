const v = require("vscode"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const run = v.commands.executeCommand;
const root = v.workspace.workspaceFolders[0].uri.fsPath;
const src = "\ufeff*** Test Cases ***\r\nExample\r\n    No Operation",
  dest = "\ufeff```robotframework\r\n" + src.slice(1) + "\r\n```";
suite("Markdown", () => {
  test("bestandsproef", async () => {
    const a = v.Uri.file(path.join(root, "login.robot")),
      b = v.Uri.file(a.fsPath + ".md");
    for (const [source, target, body, after] of [
      [a, b, src, dest],
      [b, a, dest, src],
    ]) {
      fs.writeFileSync(source.fsPath, body, { flag: "wx" });
      await v.window.showTextDocument(source);
      const w = new v.WorkspaceEdit();
      w.createFile(target, { contents: Buffer.from(after), overwrite: false });
      w.deleteFile(source);
      assert.ok(await v.workspace.applyEdit(w));
      await v.window.showTextDocument(target);
      assert.equal(v.window.activeTextEditor.document.fileName, target.fsPath);
      assert.equal(fs.readFileSync(target.fsPath, "utf8"), after);
      assert.ok(!fs.existsSync(source.fsPath));
      await run("undo");
      assert.equal(fs.readFileSync(source.fsPath, "utf8"), body);
      assert.ok(!fs.existsSync(target.fsPath));
      fs.unlinkSync(source.fsPath);
    }
    fs.writeFileSync(a.fsPath, src, { flag: "wx" });
    fs.writeFileSync(b.fsPath, "conflict", { flag: "wx" });
    await v.window.showTextDocument(a);
    const w = new v.WorkspaceEdit();
    w.createFile(b, { contents: Buffer.from(dest), overwrite: false });
    w.deleteFile(a);
    assert.equal(await v.workspace.applyEdit(w), false);
    assert.equal(fs.readFileSync(a.fsPath, "utf8"), src);
    assert.equal(fs.readFileSync(b.fsPath, "utf8"), "conflict");
    const err = new v.WorkspaceEdit();
    err.createFile(v.Uri.file(path.join(root, "?invalid.robot.md")), {
      contents: Buffer.from(dest),
      overwrite: false,
    });
    err.deleteFile(a);
    assert.equal(await v.workspace.applyEdit(err), false);
    assert.equal(fs.readFileSync(a.fsPath, "utf8"), src);
    await run("workbench.action.closeActiveEditor");
    fs.unlinkSync(a.fsPath);
    fs.unlinkSync(b.fsPath);
  });
});

const id = "robotclaude.convert",
  ok = "robotclaude.confirmConversion";
const pause = async (ms = 750) =>
  new Promise((resolve) => setTimeout(resolve, ms));
async function diff() {
  let done = false;
  const pending = run(id).finally(() => (done = true));
  for (let i = 0; i < 200; i++) {
    if ((await v.commands.getCommands()).includes(ok)) {
      const tab = v.window.tabGroups.activeTabGroup.activeTab.input;
      assert.ok(tab instanceof v.TabInputTextDiff);
      return {
        pending,
        text: (await v.workspace.openTextDocument(tab.modified)).getText(),
        tab,
      };
    }
    if (done) break;
    await pause(80);
  }
  assert.fail(
    "Geen conversiediff voor " + v.window.activeTextEditor?.document.fileName,
  );
}

suite("Markdown-opdracht", () => {
  const a = path.join(root, "tests", "login.robot"),
    b = a + ".md";
  const suiteText =
    "\ufeff*** Settings ***\r\nLibrary    Collections\r\nResource    ../resources/auth.resource\r\n*** Test Cases ***\r\nKlant *proef* & één\r\n    [Documentation]    Tekst\r\n    ...    deel twee\r\n    [Tags]    smoke\r\n    No Operation";
  const cfg = v.workspace.getConfiguration(
    "robotclaude.markdown",
    v.Uri.file(a),
  );
  const set = (k, value) =>
    cfg.update(k, value, v.ConfigurationTarget.Workspace);
  const open = async (file) => {
    await v.window.showTextDocument(v.Uri.file(file));
    await pause();
  };
  test("preview, instellingen, afbreken en conflicten", async () => {
    const manifest = v.extensions.getExtension("robotclaude.robotclaude")
      .packageJSON.contributes;
    assert.ok(manifest.commands.some((c) => c.command === id));
    assert.ok(
      manifest.menus["robotclaude.imports"].some((c) => c.command === id),
    );
    assert.ok(!manifest.keybindings?.some((c) => c.command === id));
    fs.writeFileSync(a, suiteText, { flag: "wx" });
    await open(a);
    await set("generateTableOfContents", true);
    try {
      const d = await diff();
      assert.ok(d.tab.original.path.endsWith("/tests/login.robot"));
      assert.ok(d.tab.modified.path.endsWith("/tests/login.robot.md"));
      await v.extensions
        .getExtension("vscode.markdown-language-features")
        .activate();
      const html = await run("markdown.api.render", d.text);
      const visible = html.replace(/<!--[\s\S]*?-->/g, "");
      assert.ok(
        visible.includes("Klant *proef* &amp; één") &&
          visible.includes('id="rc-1"') &&
          visible.includes("[Documentation]"),
      );
      assert.ok(
        !visible.includes("Collections") &&
          visible.includes("No Operation") &&
          visible.includes("#rc-"),
      );
      await run("robotclaude.cancelConversion");
      assert.equal(await d.pending, false);
      const second = await diff();
      await run("workbench.action.closeActiveEditor");
      assert.equal(await second.pending, false);
      const third = await diff();
      await set("hideSettings", false);
      await run(ok);
      assert.equal(await third.pending, false);
      const fourth = await diff();
      assert.ok(
        (await run("markdown.api.render", fourth.text))
          .replace(/<!--[\s\S]*?-->/g, "")
          .includes("Collections"),
      );
      fs.writeFileSync(b, "behoud", { flag: "wx" });
      await run(ok);
      assert.equal(await fourth.pending, false);
      assert.equal(await run(id), false);
      assert.equal(fs.readFileSync(b, "utf8"), "behoud");
      fs.unlinkSync(b);
      await pause();
      const fifth = await diff();
      const edit = new v.WorkspaceEdit();
      edit.insert(v.Uri.file(a), new v.Position(0, 0), "# wijziging\r\n");
      assert.ok(await v.workspace.applyEdit(edit));
      await run(ok);
      assert.equal(await fifth.pending, false);
      assert.equal(await run(id), false);
      assert.equal(fs.readFileSync(a, "utf8"), suiteText);
      await run("workbench.action.files.revert");
    } finally {
      await set("hideSettings", undefined);
      await set("generateTableOfContents", undefined);
    }
  });
  test("wisselen, terugwisselen en één Undo", async () => {
    if (!fs.existsSync(a)) fs.writeFileSync(a, suiteText, { flag: "wx" });
    const cli = path.resolve(__dirname, "../../.venv/Scripts/robotclaude.exe");
    const expected = execFileSync(cli, ["convert", "tests/login.robot"], {
      cwd: root,
      windowsHide: true,
    });
    await open(a);
    const forward = await diff();
    await run(ok);
    assert.equal(await forward.pending, true);
    assert.equal(v.window.activeTextEditor.document.fileName, b);
    assert.ok(!fs.existsSync(a));
    assert.equal(fs.readFileSync(b, "utf8"), "\ufeff" + forward.text);
    assert.deepEqual(fs.readFileSync(b), expected);
    execFileSync(
      path.resolve(__dirname, "../../.venv/Scripts/python.exe"),
      [
        "-I",
        "-m",
        "robot",
        "--dryrun",
        "--output",
        "NONE",
        "--log",
        "NONE",
        "--report",
        "NONE",
        b,
      ],
      { cwd: root, windowsHide: true },
    );
    await pause();
    const back = await diff();
    await run(ok);
    assert.equal(await back.pending, true);
    assert.equal(v.window.activeTextEditor.document.fileName, a);
    assert.equal(fs.readFileSync(a, "utf8"), suiteText);
    assert.ok(!fs.existsSync(b));
    await run("undo");
    assert.ok(!fs.existsSync(a));
    assert.equal(fs.readFileSync(b, "utf8"), "\ufeff" + forward.text);
    // A leftover .robot.md makes subsequent project-wide import checks incomplete.
    await run("workbench.action.closeActiveEditor");
    fs.unlinkSync(b);
  });
});
