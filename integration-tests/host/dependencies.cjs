const v = require("vscode");
const { spawnSync } = require("node:child_process");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { waitFor } = require("./fixes.cjs");
const run = v.commands.executeCommand;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

suite("Suiteafhankelijkheden", () =>
  test("CLI en editor bij iedere diepte, indeling en uitvoervorm", async function () {
    this.timeout(240000);
    const folder = v.workspace.workspaceFolders[0];
    const root = fs.mkdtempSync(path.join(folder.uri.fsPath, "graph-"));
    const base = path.basename(root);
    const uri = (name) => v.Uri.file(path.join(root, name));
    const source = {
      "shopping/First.robot":
        "Resource    ../sub/Left.resource\nResource    ../sub/Right.resource",
      "shopping/Second.robot": "Resource    ../sub/Right.resource",
      "Independent.robot": "Library    String",
      "sub/Left.resource":
        "Resource    ../Common.resource\n*** Keywords ***\nCheckout\n    No Operation",
      "sub/Right.resource": "Resource    ../Common.resource",
      "Common.resource": "Library    Collections",
      "Loop.resource": "Resource    Loop.resource",
    };
    fs.mkdirSync(uri("sub").fsPath);
    fs.mkdirSync(uri("shopping").fsPath);
    for (const [name, body] of Object.entries(source)) {
      const suite = name.endsWith(".robot")
        ? "\n*** Test Cases ***\nExample\n    " +
          (name.endsWith("First.robot")
            ? "Checkout\n    Checkout"
            : "No Operation")
        : "";
      source[name] = "*** Settings ***\n" + body + suite + "\n";
      fs.writeFileSync(uri(name).fsPath, source[name], { flag: "wx" });
    }
    const config = v.workspace.getConfiguration("robotclaude", folder.uri);
    const set = (key, value) =>
      config.update(key, value, v.ConfigurationTarget.Workspace);
    const directory = "dependencyGraph.outputDirectory";
    const format = "dependencyGraph.outputFormat";
    const usage = "unusedImports.enabled";
    const originals = [directory, format, usage].map((key) => [
      key,
      config.inspect(key).workspaceValue,
    ]);
    const output = path.join(
      folder.uri.fsPath,
      ".graphs",
      "project-files-depth-all.md",
    );
    const generated = new Set();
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
    async function diagram(file, id = "files.all", target = folder.uri) {
      const result = await run("robotclaude.graph." + id, target);
      assert.equal(typeof result, "string", file);
      generated.add(file);
      assert.equal(fs.readFileSync(file, "utf8"), result);
      const opened = await waitFor(() => {
        const doc = v.window.activeTextEditor?.document;
        return doc?.uri.fsPath === file && doc.getText() === result && doc;
      });
      assert.equal(opened.isDirty, false);
      if (file.endsWith(".md")) {
        assert.match(
          result,
          /^<!-- RobotClaude [a-f0-9]+ [a-f0-9]+ -->\n```mermaid\nflowchart LR\n[^`]*\n```\n$/,
        );
      } else {
        assert.match(
          result,
          /^%% RobotClaude [a-f0-9]+ [a-f0-9]+\nflowchart LR\n/,
        );
        assert.doesNotMatch(result, /```/);
      }
      return result;
    }
    const doc = await v.workspace.openTextDocument(uri("sub/Right.resource"));
    await v.window.showTextDocument(doc, { preview: false });
    try {
      await pause(650);
      const all = await diagram(output);
      assert.equal(saved("--usage"), all);
      await v.window.showTextDocument(doc);
      const palette = run("robotclaude.createDependencyGraph");
      for (let i = 0; i < 2; i++) {
        await pause(500);
        await run("workbench.action.acceptSelectedQuickOpenItem");
      }
      assert.equal(await palette, all);
      assert.equal(v.window.activeTextEditor.document.uri.fsPath, output);
      for (const term of [
        "First",
        "Second",
        "Independent",
        "Collections",
        "Loop",
        "cyclus",
      ]) {
        assert.ok(all.includes(term), term);
      }
      assert.ok(!all.includes(root));
      assert.match(all, /[|"](?:geen gebruik|onzeker)/);
      await set(usage, false);
      await set(directory, base + "/docs");
      const prefix = base.toLowerCase() + "-shopping";
      for (const ext of ["md", "mmd"]) {
        await set(format, ext.toUpperCase());
        await pause(700);
        for (const level of ["folders", "files", "keywords"]) {
          for (const depth of ["all", "0", "1", "2", "3"]) {
            const file = uri(
              `docs/${prefix}-${level}-depth-${depth}.${ext}`,
            ).fsPath;
            const graph = await diagram(
              file,
              level + "." + depth,
              uri("shopping"),
            );
            assert.equal(
              saved(
                "--dependencies",
                base + "/shopping",
                "--level",
                level,
                "--depth",
                depth === "all" ? "-1" : depth,
                "--format",
                ext === "md" ? "markdown" : "mmd",
              ),
              graph,
            );
            assert.doesNotMatch(graph, /Independent|geen gebruik|onzeker/);
            assert.equal(
              graph.includes("Collections"),
              ["all", "3"].includes(depth),
            );
            assert.equal(
              graph.includes("Checkout (2)"),
              level === "keywords" && depth !== "0",
            );
            await run("workbench.action.closeActiveEditor");
          }
        }
      }
      const single = await diagram(
        uri(`docs/${prefix}-first-keywords-depth-2.mmd`).fsPath,
        "keywords.2",
        uri("shopping/First.robot"),
      );
      assert.equal(
        saved(
          "--dependencies",
          base + "/shopping/First.robot",
          "--level",
          "keywords",
          "--depth",
          "2",
          "--format",
          "mmd",
        ),
        single,
      );
      assert.match(single, /Checkout \(2\)/);
      assert.doesNotMatch(single, /Independent|Second|Collections/);
      assert.equal(fs.readFileSync(output, "utf8"), all);
      for (const [key, value] of originals) await set(key, value);
      await pause(700);
      const editor = await v.window.showTextDocument(doc, { preview: false });
      assert.ok(
        await editor.edit((edit) =>
          edit.replace(doc.lineAt(1).range, "Resource    Missing.resource"),
        ),
      );
      const changed = await diagram(output);
      assert.doesNotMatch(changed, /Beperking/);
      assert.notEqual(changed, all);
      assert.equal(saved("--usage"), all);
      for (let i = 0; i < 200; i++) {
        const name = "extra" + i + ".resource";
        source[name] = "*** Settings ***\nResource    Common.resource\n";
        fs.writeFileSync(uri(name).fsPath, source[name], { flag: "wx" });
      }
      await pause(1200);
      const start = Date.now();
      const large = await diagram(output);
      console.log("GRAPH +200 resources (ms)", Date.now() - start);
      assert.match(large, /extra199/);
      const markdown = v.window.activeTextEditor;
      assert.ok(
        await markdown.edit((edit) =>
          edit.insert(new v.Position(0, 0), "Mijn notitie\n"),
        ),
      );
      try {
        assert.equal(
          await run("robotclaude.graph.files.all", folder.uri),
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
      for (const [key, value] of originals) await set(key, value);
      for (const file of generated) {
        const tab = v.window.tabGroups.all
          .flatMap((group) => group.tabs)
          .find((tab) => tab.input?.uri?.fsPath === file);
        if (tab) await v.window.tabGroups.close(tab);
        if (fs.existsSync(file)) fs.unlinkSync(file);
      }
      if (fs.existsSync(uri("docs").fsPath)) fs.rmdirSync(uri("docs").fsPath);
      await v.window.showTextDocument(doc, { preview: false });
      await run("workbench.action.revertAndCloseActiveEditor");
      for (const name of Object.keys(source)) fs.unlinkSync(uri(name).fsPath);
      fs.rmdirSync(uri("sub").fsPath);
      fs.rmdirSync(uri("shopping").fsPath);
      fs.rmdirSync(root);
    }
  }),
);
