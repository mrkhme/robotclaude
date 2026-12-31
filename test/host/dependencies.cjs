const v = require("vscode");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { waitFor } = require("./fixes.cjs");
const run = v.commands.executeCommand;

suite("Suiteafhankelijkheden", () =>
  test("gedeelde bron, map, multiselectie, gewijzigde buffer en ontbrekend doel", async () => {
    const folder = v.workspace.workspaceFolders[0];
    const root = fs.mkdtempSync(path.join(folder.uri.fsPath, "graph-"));
    const uri = (name) => v.Uri.file(path.join(root, name));
    const source = {
      "First.robot":
        "Resource    sub/Left.resource\nResource    sub/Right.resource",
      "Second.robot": "Resource    sub/Right.resource",
      "sub/Left.resource": "Resource    ../Common.resource",
      "sub/Right.resource": "Resource    ../Common.resource",
      "Common.resource": "Library    Collections",
      "Loop.resource": "Resource    Loop.resource",
    };
    fs.mkdirSync(uri("sub").fsPath);
    for (const [name, body] of Object.entries(source)) {
      const suite = name.endsWith(".robot")
        ? "\n*** Test Cases ***\nExample\n    No Operation"
        : "";
      source[name] = "*** Settings ***\n" + body + suite + "\n";
      fs.writeFileSync(uri(name).fsPath, source[name], { flag: "wx" });
    }
    const webview = () => {
      const tab = v.window.tabGroups.activeTabGroup.activeTab;
      return tab?.input instanceof v.TabInputWebview && tab;
    };
    async function diagram(command, ...names) {
      const selected = names.map(uri);
      const args = names.length ? [selected[0], selected] : [];
      const result = await run("robotclaude." + command, ...args);
      assert.equal(typeof result, "string");
      const tab = await waitFor(
        () => webview()?.label?.endsWith(" ms") && webview(),
      );
      console.log(tab.label);
      assert.ok(await v.window.tabGroups.close(tab));
      return result;
    }
    const doc = await v.workspace.openTextDocument(uri("sub/Right.resource"));
    await v.window.showTextDocument(doc);
    try {
      // Let the watcher finish delivering creation events for this snapshot.
      await new Promise((resolve) => setTimeout(resolve, 650));
      const all = await diagram("dependencies");
      for (const term of [
        "mermaid",
        "First",
        "Second",
        "Collections",
        "Loop",
        "cyclus",
      ]) {
        assert.ok(all.includes(term), term);
      }
      assert.ok(!all.includes(root));
      assert.doesNotMatch(all, /· (geen gebruik|onzeker) /);
      const config = v.workspace.getConfiguration("robotclaude", folder.uri);
      const set = (value) =>
        config.update(
          "unusedImports.enabled",
          value,
          v.ConfigurationTarget.Workspace,
        );
      try {
        await set(true);
        await new Promise((resolve) => setTimeout(resolve, 700));
        const on = await diagram("dependencies");
        assert.match(on, /· (geen gebruik|onzeker)/);
      } finally {
        await set(undefined);
      }
      await new Promise((resolve) => setTimeout(resolve, 700));
      const shared = await diagram("impact", "Common.resource");
      assert.match(shared, /Bekende suites: 2/);
      assert.match(shared, /Left/);
      assert.match(shared, /Right/);
      const both = await diagram(
        "impact",
        "sub/Left.resource",
        "sub/Right.resource",
      );
      assert.match(both, /Bekende suites: 2/);
      assert.match(await diagram("impact", "sub"), /Bekende suites: 2/);
      const one = await diagram("outgoing", "First.robot");
      assert.match(one, /Collections/);
      assert.doesNotMatch(one, /Second/);
      const editor = await v.window.showTextDocument(doc);
      assert.ok(
        await editor.edit((edit) =>
          edit.replace(doc.lineAt(1).range, "Resource    Missing.resource"),
        ),
      );
      const changed = await diagram("impact", "Common.resource");
      assert.match(changed, /Bekende suites: 1/);
      assert.match(changed, /Beperking/);
      assert.doesNotMatch(changed, /Second/);
      for (let i = 0; i < 200; i++) {
        const name = "extra" + i + ".resource";
        source[name] = "*** Settings ***\nResource    Common.resource\n";
        fs.writeFileSync(uri(name).fsPath, source[name], { flag: "wx" });
      }
      await new Promise((resolve) => setTimeout(resolve, 1200));
      const large = await diagram("dependencies");
      assert.match(large, /extra199/);
      for (const [name, text] of Object.entries(source)) {
        assert.equal(fs.readFileSync(uri(name).fsPath, "utf8"), text);
      }
    } finally {
      if (webview()) await v.window.tabGroups.close(webview());
      await v.window.showTextDocument(doc);
      await run("workbench.action.revertAndCloseActiveEditor");
      for (const name of Object.keys(source)) fs.unlinkSync(uri(name).fsPath);
      fs.rmdirSync(uri("sub").fsPath);
      fs.rmdirSync(root);
    }
  }),
);
