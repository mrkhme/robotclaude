// Run only in the disposable package fixture or the saved routes example.
const v = require("vscode");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const run = v.commands.executeCommand;
exports.run = async () => {
  const folder = v.workspace.workspaceFolders[0];
  const common = v.Uri.joinPath(folder.uri, "Common.resource");
  const output = v.Uri.joinPath(folder.uri, "dependency-graph.md");
  const doc = await v.workspace.openTextDocument(common);
  await v.window.showTextDocument(doc, { preview: false });
  assert.match(await run("robotclaude.status"), /Kern actief/);
  const all = await run("robotclaude.createDependencyGraph", common);
  assert.match(all, /Bekende suites: 2/);
  assert.match(all, /First\.robot/);
  assert.match(all, /Second\.robot/);
  assert.match(all, /Common\.resource/);
  assert.match(all, /Collections/);
  assert.match(all, /los\/A.resource · onbereikbaar/);
  assert.match(all, /los\/B.resource · onbereikbaar/);
  assert.match(all, /cyclus/);
  assert.equal(fs.readFileSync(output.fsPath, "utf8"), all);
  assert.equal(v.window.activeTextEditor.document.uri.fsPath, output.fsPath);
  assert.equal(v.window.activeTextEditor.document.getText(), all);
  assert.equal(doc.isDirty, false);
  console.log("ROUTES", output.fsPath);
};
