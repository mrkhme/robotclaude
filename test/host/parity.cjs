const v = require("vscode");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
async function waitFor(read) {
  for (let i = 0; i < 80; i++) {
    const value = await read();
    if (value) return value;
    await new Promise((r) => setTimeout(r, 150));
  }
  assert.fail("Geen actueel resultaat voor " + read);
}

suite("Gedeelde kern", () =>
  test("projectinstelling, buffer, opslaan, CLI en herstel", async () => {
    const folder = v.workspace.workspaceFolders[0];
    const root = folder.uri.fsPath;
    const python = v.workspace
      .getConfiguration("robotcode", folder.uri)
      .get("python");
    const dir = path.dirname(python);
    const cli = path.join(
      dir,
      path.basename(dir).toLowerCase() === "scripts" ? "" : "Scripts",
      "robotclaude.exe",
    );
    const command = v.commands.executeCommand;
    const cfg = v.workspace.getConfiguration("robotclaude", folder.uri);
    const initial = cfg.inspect("libraries").workspaceValue;
    const control = "unusedImports.enabled";
    const previous = cfg.inspect(control).workspaceValue;
    const toml = path.join(root, "pyproject.toml");
    const demo = path.join(root, "tests", "demo.robot");
    const before = fs.readFileSync(demo);
    const inspect = () => command("robotclaude.status");
    function report(code) {
      const p = spawnSync(cli, ["check", "imports", root, "--format", "json"], {
        encoding: "utf8",
        windowsHide: true,
      });
      if (p.error) throw p.error;
      assert.equal(p.status, code, p.stderr || p.stdout);
      return JSON.parse(p.stdout);
    }
    if (!fs.existsSync(toml))
      fs.writeFileSync(
        toml,
        '[tool.robotclaude]\nlibraries = [{name="Collections",libdoc="Collections.json"}]\n',
        { flag: "wx" },
      );
    const doc = await v.workspace.openTextDocument(demo);
    const ed = await v.window.showTextDocument(doc);
    const warnings = () =>
      v.languages
        .getDiagnostics(doc.uri)
        .filter((d) => d.source === "RobotClaude");
    try {
      await cfg.update("libraries", undefined, v.ConfigurationTarget.Workspace);
      await waitFor(async () => (await inspect()).includes("pyproject.toml"));
      await cfg.update("libraries", [], v.ConfigurationTarget.Workspace);
      await waitFor(async () => (await inspect()).includes("via VS Code"));
      assert.doesNotMatch(await command("robotclaude.catalog"), /Collections/);
      await cfg.update("libraries", undefined, v.ConfigurationTarget.Workspace);
      await waitFor(async () =>
        (await command("robotclaude.catalog")).includes("Collections"),
      );
      assert.deepEqual(report(0).findings, []);
      await cfg.update(control, true, v.ConfigurationTarget.Workspace);
      assert.ok(
        await ed.edit((b) =>
          b.insert(
            new v.Position(2, 0),
            "Resource    ../resources/auth.resource\n",
          ),
        ),
      );
      const d = await waitFor(() =>
        warnings().find((d) => d.code === "ImportUnused"),
      );
      assert.equal(d.range.start.line, 2);
      assert.deepEqual(report(0).findings, []);
      assert.ok(await doc.save());
      assert.deepEqual(report(1).findings, [
        {
          kind: "no_usage_found",
          path: "tests/demo.robot",
          line: 3,
          import: "Resource ../resources/auth.resource",
        },
      ]);
      await command("undo");
      assert.ok(await doc.save());
      await waitFor(() => warnings().length === 0);
      assert.deepEqual(fs.readFileSync(demo), before);
      assert.deepEqual(report(0).findings, []);
    } finally {
      await cfg.update(control, previous, v.ConfigurationTarget.Workspace);
      await cfg.update("libraries", initial, v.ConfigurationTarget.Workspace);
    }
  }),
);
