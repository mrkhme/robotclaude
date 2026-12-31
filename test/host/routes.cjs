// Run only in the disposable package fixture or the saved routes example.
// No file is written. The selected library comes from the project's own imports.
const v = require("vscode");
const assert = require("node:assert/strict");
const run = v.commands.executeCommand;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function check(pending, library = true) {
  const text = await pending;
  assert.match(text, /Bekende suites: 2/);
  assert.match(text, /First.robot/);
  assert.match(text, /Second.robot/);
  assert.match(text, /Common.resource/);
  if (library) assert.match(text, /Collections/);
  for (let i = 0; i < 100; i++) {
    const tab = v.window.tabGroups.activeTabGroup.activeTab;
    if (tab?.label.endsWith(" ms")) {
      console.log("ROUTES", tab.label);
      await v.window.tabGroups.close(tab);
      return text;
    }
    await wait(100);
  }
  assert.fail("Geen gerenderd diagram");
}
exports.run = async () => {
  const folder = v.workspace.workspaceFolders[0];
  const common = v.Uri.joinPath(folder.uri, "Common.resource");
  const doc = await v.workspace.openTextDocument(common);
  await v.window.showTextDocument(doc);
  assert.match(await run("robotclaude.status"), /Kern actief/);
  const all = await check(run("robotclaude.dependencies"));
  assert.match(all, /los\/A.resource · onbereikbaar/);
  assert.match(all, /los\/B.resource · onbereikbaar/);
  assert.match(all, /cyclus/);
  await v.window.showTextDocument(doc);
  const impact = await check(run("robotclaude.impact"), false);
  assert.doesNotMatch(impact, /los\/A.resource/);
  const library = run("robotclaude.libraryImpact");
  await wait(1200);
  await run("workbench.action.acceptSelectedQuickOpenItem");
  const paths = await check(library);
  assert.doesNotMatch(paths, /los\/A.resource/);
  assert.equal(doc.isDirty, false);
};
