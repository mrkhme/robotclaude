// Read the installed demo as-is. All edits stay in memory and are undone.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const v = require("vscode");
const run = v.commands.executeCommand;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(check) {
  for (let i = 0; i < 150; i++) {
    const answer = check();
    if (answer) return answer;
    await wait(200);
  }
  assert.fail("Geen resultaat voor " + check);
}
exports.run = async () => {
  const root = v.workspace.workspaceFolders[0].uri.fsPath;
  const file = path.join(root, "tests", "demo.robot");
  const before = fs.readFileSync(file);
  const doc = await v.workspace.openTextDocument(file);
  assert.ok(!doc.isDirty && doc.getText() === before.toString());
  assert.equal(
    v.workspace.getConfiguration("files", doc).get("autoSave"),
    "off",
  );
  const editor = await v.window.showTextDocument(doc);
  const status = await run("robotclaude.status");
  console.log(status);
  assert.match(status, /Kern actief · libraries via standaard/);
  for (const name of ["Collections.json", "pyproject.toml"])
    assert.ok(!fs.existsSync(path.join(root, name)));
  const start = doc.getText();
  const eol = doc.eol === v.EndOfLine.CRLF ? "\r\n" : "\n";
  const base = start.trimEnd() + eol + "    ";
  const missing = () =>
    v.languages
      .getDiagnostics(doc.uri)
      .find(
        (d) =>
          d.source === "robotcode" &&
          (d.code?.value ?? d.code) === "KeywordNotFound",
      );
  for (const [label, call, prefix, args] of [
    [
      "Resource · ../resources/auth.resource",
      "Log In As Customer",
      "Log In As",
      "",
    ],
    [
      "Library · Collections",
      "Append To List",
      "Append To L",
      "    ${items}    ok",
    ],
  ]) {
    for (const completion of [false, true]) {
      const name = completion ? prefix : call;
      const input = base + name + args;
      assert.ok(
        await editor.edit((b) =>
          b.replace(
            new v.Range(doc.positionAt(0), doc.positionAt(start.length)),
            input,
          ),
        ),
      );
      const pos = doc.positionAt(base.length + name.length);
      editor.selection = new v.Selection(pos, pos);
      const diagnostic = await until(missing);
      if (completion) {
        await run("editor.action.triggerSuggest");
        await wait(900);
        await run("acceptSelectedSuggestion");
        await wait(180);
      } else {
        const actions = await run(
          "vscode.executeCodeActionProvider",
          doc.uri,
          diagnostic.range,
        );
        const selected = actions.find(
          (a) => a.title === "Import " + label,
        )?.command;
        assert.ok(
          selected && (await run(selected.command, ...selected.arguments)),
        );
      }
      const expected = (base + call + args).replace(
        eol + eol,
        eol + label.replace(" · ", "    ") + eol + eol,
      );
      assert.equal(doc.getText(), expected);
      await until(() => !missing());
      await run("undo");
      assert.equal(doc.getText(), input);
      await run("undo");
      assert.equal(doc.getText(), start);
      await until(() => !missing());
      console.log("DEMO", label, completion ? "completion" : "fix", "Undo OK");
    }
  }
  assert.deepEqual(fs.readFileSync(file), before);
  assert.ok(!doc.isDirty);
};
