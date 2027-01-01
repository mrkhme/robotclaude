const v = require("vscode");
const { spawnSync } = require("node:child_process");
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
      "Independent.robot": "Library    String",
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
    const config = v.workspace.getConfiguration("robotclaude", folder.uri);
    const set = (key, value) =>
      config.update(key, value, v.ConfigurationTarget.Workspace);
    const directory = "dependencyGraph.outputDirectory";
    const output = path.join(folder.uri.fsPath, "dependency-graph.md");
    const custom = uri("docs/dependency-graph.md").fsPath;
    assert.ok(!fs.existsSync(output));
    function saved(...flags) {
      const python = v.workspace
        .getConfiguration("robotcode", folder.uri)
        .get("python");
      const cli = path.resolve(
        __dirname,
        "../../.venv/Scripts/robotclaude.exe",
      );
      const result = spawnSync(
        cli,
        ["graph", folder.uri.fsPath, "--interpreter", python, ...flags],
        {
          encoding: "utf8",
          windowsHide: true,
        },
      );
      if (result.error) throw result.error;
      // Other host fixtures may include deliberate gaps such as login.robot.md.
      if (result.status === 2) assert.ok(result.stderr.trim());
      else assert.equal(result.status, 0, result.stderr);
      return result.stdout;
    }
    async function diagram(file, ...names) {
      const selected = names.map(uri);
      const args = names.length ? [selected[0], selected] : [];
      const result = await run("robotclaude.createDependencyGraph", ...args);
      assert.equal(typeof result, "string");
      assert.equal(fs.readFileSync(file, "utf8"), result);
      const opened = await waitFor(() => {
        const doc = v.window.activeTextEditor?.document;
        return doc?.uri.fsPath === file && doc.getText() === result && doc;
      });
      assert.equal(opened.isDirty, false);
      assert.equal(result.match(/Independent\.robot/g)?.length, 1);
      assert.match(
        result,
        /^<!-- RobotClaude [a-f0-9]+ -->\n```mermaid\nflowchart LR\n[^\x60]*\n```\n$/,
      );
      assert.match(result, /First\.robot/);
      assert.match(result, /Second\.robot/);
      assert.equal(result.match(/^```mermaid/gm)?.length, 1);
      return result;
    }
    const doc = await v.workspace.openTextDocument(uri("sub/Right.resource"));
    await v.window.showTextDocument(doc, { preview: false });
    try {
      // Let the watcher finish delivering creation events for this snapshot.
      await new Promise((resolve) => setTimeout(resolve, 650));
      const all = await diagram(output);
      assert.equal(saved("--usage"), all);
      for (const term of ["Collections", "Loop", "cyclus"]) {
        assert.ok(all.includes(term), term);
      }
      assert.ok(!all.includes(root));
      assert.match(all, /· (geen gebruik|onzeker)/);
      try {
        await set("unusedImports.enabled", false);
        await set(directory, path.basename(root) + "/docs");
        await new Promise((resolve) => setTimeout(resolve, 700));
        const off = await diagram(custom, "First.robot");
        assert.equal(saved(), off);
        assert.doesNotMatch(off, /· (geen gebruik|onzeker)/);
        assert.equal(fs.readFileSync(output, "utf8"), all);
      } finally {
        await set(directory, undefined);
        await set("unusedImports.enabled", undefined);
      }
      await new Promise((resolve) => setTimeout(resolve, 700));
      assert.equal(await diagram(output, "Common.resource"), all);
      assert.equal(
        await diagram(output, "sub/Left.resource", "sub/Right.resource"),
        all,
      );
      assert.equal(await diagram(output, "sub"), all);
      const editor = await v.window.showTextDocument(doc, { preview: false });
      assert.ok(
        await editor.edit((edit) =>
          edit.replace(doc.lineAt(1).range, "Resource    Missing.resource"),
        ),
      );
      const changed = await diagram(output, "Common.resource");
      assert.doesNotMatch(changed, /Beperking/);
      assert.notEqual(changed, all);
      assert.equal(saved("--usage"), all);
      for (let i = 0; i < 200; i++) {
        const name = "extra" + i + ".resource";
        source[name] = "*** Settings ***\nResource    Common.resource\n";
        fs.writeFileSync(uri(name).fsPath, source[name], { flag: "wx" });
      }
      await new Promise((resolve) => setTimeout(resolve, 1200));
      const large = await diagram(output);
      assert.match(large, /extra199/);
      const markdown = v.window.activeTextEditor;
      assert.ok(
        await markdown.edit((edit) =>
          edit.insert(new v.Position(0, 0), "Mijn notitie\n"),
        ),
      );
      try {
        assert.equal(
          await run("robotclaude.createDependencyGraph", uri("sub")),
          undefined,
        );
        assert.equal(markdown.document.getText(), "Mijn notitie\n" + large);
        assert.equal(fs.readFileSync(output, "utf8"), large);
      } finally {
        await v.window.showTextDocument(markdown.document);
        await run("workbench.action.revertAndCloseActiveEditor");
      }
      for (const [name, text] of Object.entries(source)) {
        assert.equal(fs.readFileSync(uri(name).fsPath, "utf8"), text);
      }
    } finally {
      for (const file of [output, custom]) {
        const tab = v.window.tabGroups.all
          .flatMap((group) => group.tabs)
          .find((tab) => tab.input?.uri?.fsPath === file);
        if (tab) await v.window.tabGroups.close(tab);
        if (fs.existsSync(file)) fs.unlinkSync(file);
      }
      if (fs.existsSync(path.dirname(custom)))
        fs.rmdirSync(path.dirname(custom));
      await v.window.showTextDocument(doc, { preview: false });
      await run("workbench.action.revertAndCloseActiveEditor");
      for (const name of Object.keys(source)) fs.unlinkSync(uri(name).fsPath);
      fs.rmdirSync(uri("sub").fsPath);
      fs.rmdirSync(root);
    }
  }),
);
