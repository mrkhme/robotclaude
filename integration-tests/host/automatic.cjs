const v = require("vscode"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const { waitFor } = require("./fixes.cjs");
const run = v.commands.executeCommand;
const folder = v.workspace.workspaceFolders[0],
  cfg = v.workspace.getConfiguration("robotclaude", folder.uri);
const time = (ms = 1200) => new Promise((r) => setTimeout(r, ms));
const head = "*** Settings ***\r\n",
  auth = "Resource    ../resources/auth.resource\r\n",
  lib = "Library    Collections\r\n",
  keep = "# robotclaude.unusedImports.autoRemove: off\r\n",
  body = "\r\n*** Test Cases ***\r\nIdle\r\n    No Operation\r\n",
  call = "    Log In As Customer\r\n";
async function open(file, text) {
  const dest = path.join(folder.uri.fsPath, "tests", file + ".robot");
  fs.writeFileSync(dest, text, { flag: "wx" });
  const doc = await v.workspace.openTextDocument(dest);
  return v.window.showTextDocument(doc);
}
suite("Automatisch opruimen", () => {
  test("RobotCode opslaacties", async () => {
    const text = head + auth + lib + body;
    const ed = await open("savecheck", text),
      doc = ed.document;
    await run("robotclaude.status");
    await time(2100);
    const actions = await run(
      "vscode.executeCodeActionProvider",
      doc.uri,
      doc.lineAt(1).range,
      v.CodeActionKind.Source.value,
    );
    console.log(
      "SAVEACTIONS",
      actions.map((a) => a.title),
    );
    assert.ok(
      !actions.some((a) => /unused import|organize import/i.test(a.title)),
    );
    await ed.edit((b) => b.insert(doc.positionAt(0), "# check\r\n"));
    assert.ok(await doc.save());
    assert.equal(doc.getText(), "# check\r\n" + text);
  });

  const setting = "unusedImports.autoRemove";
  const files = v.workspace.getConfiguration("files", folder.uri);
  const set = (key, value, config = cfg) =>
    config.update(key, value, v.ConfigurationTarget.Workspace);
  const old = [
    [setting, cfg],
    ["unusedImports.enabled", cfg],
    ["autoSave", files],
    ["autoSaveDelay", files],
  ].map(([key, c]) => [key, c.inspect(key)?.workspaceValue, c]);
  suiteTeardown(async () => {
    for (const [key, value, c] of old) await set(key, value, c);
  });
  test("standaard markeren zonder verwijderen bij typen en opslaan", async () => {
    const enabled = "unusedImports.enabled";
    for (const [key, value] of [
      [enabled, true],
      [setting, "off"],
    ]) {
      const option = v.workspace
        .getConfiguration("robotclaude", folder.uri)
        .inspect(key);
      assert.equal(option.defaultValue, value);
      assert.equal(option.globalValue, undefined);
      assert.equal(option.workspaceValue, undefined);
      assert.equal(option.workspaceFolderValue, undefined);
    }
    const idle = head + auth + lib + body;
    const editor = await open("default-review", idle + call);
    const doc = editor.document;
    const marked = (line) =>
      v.languages
        .getDiagnostics(doc.uri)
        .some(
          (d) =>
            d.source === "RobotClaude" &&
            d.code === "ImportUnused" &&
            d.range.start.line === line,
        );
    await waitFor(() => marked(2));
    assert.ok(!marked(1));
    assert.equal(doc.getText(), idle + call);
    await set("autoSaveDelay", 1500, files);
    await set("autoSave", "afterDelay", files);
    try {
      assert.ok(
        await editor.edit((b) =>
          b.delete(
            new v.Range(
              doc.positionAt(idle.length),
              doc.positionAt(doc.getText().length),
            ),
          ),
        ),
      );
      await waitFor(() => marked(1) && marked(2));
      await waitFor(() => !doc.isDirty);
      assert.equal(fs.readFileSync(doc.fileName, "utf8"), idle);
    } finally {
      await set("autoSave", "off", files);
    }
    const note = "# bewaard\r\n";
    assert.ok(
      await editor.edit((b) => b.insert(doc.positionAt(idle.length), note)),
    );
    assert.ok(await doc.save());
    assert.equal(fs.readFileSync(doc.fileName, "utf8"), idle + note);
    await waitFor(() => marked(1) && marked(2));
    try {
      await set(setting, "onSaveUnknown");
      assert.ok(
        await editor.edit((b) => b.insert(doc.positionAt(idle.length), note)),
      );
      await time();
      assert.ok(await doc.save());
      assert.equal(fs.readFileSync(doc.fileName, "utf8"), idle + note + note);
    } finally {
      await set(setting, undefined);
    }
  });
  test("direct, resterend gebruik, intrekken en Undo", async () => {
    assert.equal(cfg.get(setting), "off");
    const start = head + auth + body;
    const editor = await open("immediate", start + call + call);
    const doc = editor.document;
    const replace = async (text) => {
      assert.ok(
        await editor.edit((b) =>
          b.replace(
            new v.Range(
              doc.positionAt(0),
              doc.positionAt(doc.getText().length),
            ),
            text,
          ),
        ),
      );
    };
    await set("unusedImports.enabled", false);
    await set(setting, "immediate");
    await replace(start);
    await time();
    assert.equal(doc.getText(), start);
    await set("unusedImports.enabled", true);
    await time(1700);
    await replace(start + call + call);
    await time();
    await replace(start + call);
    await time();
    assert.equal(doc.getText(), start + call);
    await replace(start);
    await time(100);
    await replace(start + call);
    await time();
    assert.equal(doc.getText(), start + call);
    await replace(start);
    await set(setting, "off");
    await time();
    assert.equal(doc.getText(), start);
    await replace(start + call);
    await set(setting, "immediate");
    await time(1800);
    await replace(start);
    await time(1700);
    assert.equal(doc.getText(), head + body);
    await run("undo");
    assert.equal(doc.getText(), start);
    await time();
    assert.equal(doc.getText(), start);
    await run("undo");
    assert.equal(doc.getText(), start + call);
    await run("redo");
    assert.equal(doc.getText(), start);
    await run("redo");
    await time();
    assert.equal(doc.getText(), head + body);
    await replace(start + call);
    await time();
    editor.selection = new v.Selection(
      doc.positionAt(start.length),
      doc.positionAt(doc.getText().length),
    );
    await run("deleteLeft");
    await time(1700);
    assert.equal(doc.getText(), head + body);
    await run("undo");
    assert.equal(doc.getText(), start + call);
    await replace(start);
    await time();
    assert.equal(doc.getText(), start);
    await replace(start + call);
    await time();
    await replace(start + "    Log In As\r\n");
    await time();
    assert.equal(doc.getText(), start + "    Log In As\r\n");
    await replace(start + call);
    await time();
    const source = path.join(
      folder.uri.fsPath,
      "resources",
      "untouched.resource",
    );
    await replace(start);
    fs.writeFileSync(
      source,
      "*** Keywords ***\nUntouched\n    No Operation\n",
      { flag: "wx" },
    );
    await time();
    assert.equal(doc.getText(), start);
    await set(setting, "off");
  });
  test("offline Browser na de laatste aanroep en Undo", async () => {
    await set("unusedImports.enabled", true);
    await set(setting, "immediate");
    const original = "*** Test Cases ***\r\nExample\r\n    New Brow";
    const editor = await open("browser-cleanup", original);
    const doc = editor.document;
    const pos = doc.lineAt(2).range.end;
    editor.selection = new v.Selection(pos, pos);
    await run("editor.action.triggerSuggest");
    await time();
    await run("acceptSelectedSuggestion");
    await time();
    const used = head + "Library    Browser\r\n\r\n" + original + "ser";
    assert.equal(doc.getText(), used);
    editor.selection = new v.Selection(5, 4, 5, 15);
    await run("deleteLeft");
    await time(1700);
    assert.equal(doc.getText(), head + "\r\n" + original.slice(0, -8));
    await run("undo");
    assert.equal(doc.getText(), used);
    await set(setting, "off");
  });
  test("handmatig, meerdere regels en uitzondering", async () => {
    await set("unusedImports.enabled", true);
    await set(setting, "onManualSave");
    const guarded = keep + "Resource    ../resources/session.resource\r\n";
    const original = head + auth + lib + guarded + body;
    const editor = await open("manual", original);
    const doc = editor.document,
      marker = "# invoer\r\n";
    await editor.edit((b) => b.insert(doc.positionAt(0), marker));
    await time(1100);
    assert.equal(doc.getText(), marker + original);
    assert.ok(await doc.save());
    assert.equal(
      fs.readFileSync(doc.fileName, "utf8"),
      marker + head + guarded + body,
    );
    await run("undo");
    assert.equal(doc.getText(), marker + original);
    await set(setting, "off");
  });
  test("uitzonderingen volgen de actuele regel bij herhaald opslaan", async () => {
    await set("unusedImports.enabled", true);
    await set(setting, "onManualSave");
    const other = "Resource    ../resources/admin.resource\r\n";
    const ed = await open("repeated", head + body),
      doc = ed.document;
    await run("robotclaude.catalog");
    await time();
    for (const [first, second] of [
      [auth, other],
      [other, auth],
      [auth, other],
    ]) {
      const input = head + keep + first + second + keep + lib + body;
      await ed.edit((b) =>
        b.replace(
          new v.Range(doc.positionAt(0), doc.positionAt(doc.getText().length)),
          input,
        ),
      );
      assert.ok(await doc.save());
      assert.equal(doc.getText(), input.replace(second, ""));
      await run("undo");
      assert.equal(doc.getText(), input);
    }
    await set(setting, "off");
  });
  test("vertraging, handmatig overslaan en Auto Save na Undo", async () => {
    await set("unusedImports.enabled", true);
    await set(setting, "onAutoSave");
    const start = head + auth + body;
    const ed = await open("delay", start);
    const doc = ed.document;
    const insert = () =>
      ed.edit((b) => b.insert(doc.positionAt(0), "# edit\r\n"));
    await insert();
    assert.ok(await doc.save());
    assert.ok(doc.getText().includes(auth));
    await set("autoSaveDelay", 1500, files);
    await set("autoSave", "afterDelay", files);
    await insert();
    const before = doc.getText();
    await waitFor(() => !doc.isDirty);
    assert.equal(
      fs.readFileSync(doc.fileName, "utf8"),
      before.replace(auth, ""),
    );
    await run("undo");
    assert.equal(doc.getText(), before);
    await time(2600);
    assert.equal(fs.readFileSync(doc.fileName, "utf8"), before);
    await set(setting, "onManualSave");
    await insert();
    await waitFor(() => !doc.isDirty);
    assert.ok(doc.getText().includes(auth));
    await set("autoSave", "off", files);
  });
  test("Auto Save na Fix All behoudt een ongebruikte import", async () => {
    await set("unusedImports.enabled", true);
    await set(setting, "onAutoSave");
    await set("autoSaveDelay", 1500, files);
    await set("autoSave", "afterDelay", files);
    try {
      const original = head + lib + body + call;
      const doc = (await open("fix-save", original)).document;
      await waitFor(() =>
        v.languages
          .getDiagnostics(doc.uri)
          .some(
            (d) =>
              d.source === "robotcode" &&
              (d.code?.value ?? d.code) === "KeywordNotFound",
          ),
      );
      assert.ok(await run("robotclaude.fixAll"));
      await waitFor(() => !doc.isDirty);
      assert.equal(
        fs.readFileSync(doc.fileName, "utf8"),
        head + lib + auth + body + call,
      );
      await run("undo");
      assert.equal(doc.getText(), original);
    } finally {
      await set("autoSave", "off", files);
    }
  });
  test("focusverlies", async () => {
    await set("unusedImports.enabled", true);
    await set(setting, "onAutoSave");
    await set("autoSave", "onFocusChange", files);
    const other = (await open("otherfocus", head + body)).document;
    await v.window.showTextDocument(other, { preview: false });
    const ed = await open("focus", head + auth + body);
    await run("robotclaude.catalog");
    await time(1100);
    const doc = ed.document;
    await ed.edit((b) => b.insert(doc.positionAt(0), "# focus\r\n"));
    await v.window.showTextDocument(other);
    await waitFor(() => !doc.isDirty);
    assert.equal(
      fs.readFileSync(doc.fileName, "utf8"),
      "# focus\r\n" + head + body,
    );
    await set("autoSave", "off", files);
  });
});
