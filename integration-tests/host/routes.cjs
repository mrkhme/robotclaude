// Run only in the disposable package fixture or the saved routes example.
const v = require("vscode");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const run = v.commands.executeCommand;
exports.run = async () => {
  const folder = v.workspace.workspaceFolders[0];
  const common = v.Uri.joinPath(folder.uri, "Common.resource");
  const output = v.Uri.joinPath(
    folder.uri,
    ".graphs",
    "project-files-depth-all.md",
  );
  const doc = await v.workspace.openTextDocument(common);
  await v.window.showTextDocument(doc, { preview: false });
  assert.match(await run("robotclaude.status"), /Kern actief/);
  const all = await run("robotclaude.graph.files.all", folder.uri);
  assert.doesNotMatch(all, /Bekende suites|onbereikbaar/);
  assert.match(all, /"First"\]\]:::suite/);
  assert.match(all, /"Second"\]\]:::suite/);
  assert.match(all, /"Common"\]:::resource/);
  assert.match(all, /Collections/);
  assert.match(all, /subgraph .*\["los"\]/);
  assert.match(all, /"A"\]:::resource/);
  assert.match(all, /"B"\]:::resource/);
  assert.match(all, /cyclus/);
  assert.equal(fs.readFileSync(output.fsPath, "utf8"), all);
  assert.equal(v.window.activeTextEditor.document.uri.fsPath, output.fsPath);
  assert.equal(v.window.activeTextEditor.document.getText(), all);
  assert.equal(doc.isDirty, false);
  console.log("ROUTES", output.fsPath);
};
