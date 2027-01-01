const v = require("vscode");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");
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
    function source(...args) {
      const p = spawnSync(
        cli,
        [...args, "--root", root, "--interpreter", python],
        {
          encoding: "utf8",
          windowsHide: true,
        },
      );
      if (p.error) throw p.error;
      assert.equal(p.status, 0, p.stderr || p.stdout);
      assert.equal(p.stderr, "");
      return JSON.parse(p.stdout);
    }
    async function compareSources() {
      const status = source("status");
      const message = await inspect();
      assert.ok(message.includes("libraries via " + status.origin));
      for (const note of status.notes) assert.ok(message.includes(note), note);
      const target = "tests/demo.robot";
      const catalog = source("catalog", target);
      assert.equal(catalog.stamp, status.stamp);
      const labels = new Set([
        ...catalog.items.map((i) => i.path),
        ...catalog.reasons,
        ...catalog.notes,
      ]);
      assert.equal(
        await command("robotclaude.catalog"),
        [...labels].join(" · "),
      );
      const start = doc.lineCount;
      const end = doc.lineAt(start - 1).range.end;
      assert.ok(
        await ed.edit((b) => b.insert(end, "\n    Reset Acc\n    New Brow")),
      );
      assert.ok(await doc.save());
      for (const line of [start, start + 1]) {
        const pos = doc.lineAt(line).range.end;
        const result = source(
          "suggest",
          target,
          String(line + 1),
          String(pos.character + 1),
        );
        assert.equal(result.items.length, line === start ? 2 : 1);
        const list = await waitFor(async () => {
          const result = await command(
            "vscode.executeCompletionItemProvider",
            doc.uri,
            pos,
          );
          return (
            result.items.some((i) => i.additionalTextEdits?.length) && result
          );
        });
        for (const item of result.items) {
          const candidate = list.items.find(
            (i) =>
              i.label.label === item.name &&
              i.label.description?.includes(item.edit.label),
          );
          assert.ok(candidate, item.path);
          const [edit] = candidate.additionalTextEdits;
          assert.equal(edit.newText, item.edit.text);
          assert.equal(doc.offsetAt(edit.range.start), item.edit.offset);
          assert.ok(edit.range.isEmpty);
          if (item.reference) {
            const [hit] = source("references", item.name).hits;
            assert.deepEqual(item.reference, hit);
            assert.ok(candidate.label.description.includes(hit.status));
            assert.ok(
              candidate.detail.includes(hit.package + " " + hit.version),
            );
          }
        }
      }
      await command("undo");
      assert.ok(await doc.save());
      assert.deepEqual(fs.readFileSync(demo), before);
    }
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
      await cfg.update(
        "libraries",
        [{ name: "Fixture.Collections", libdoc: "Collections.json" }],
        v.ConfigurationTarget.Workspace,
      );
      await waitFor(async () => (await inspect()).includes("via VS Code"));
      assert.match(
        await command("robotclaude.catalog"),
        /Fixture\.Collections/,
      );
      await cfg.update("libraries", undefined, v.ConfigurationTarget.Workspace);
      await waitFor(async () =>
        (await command("robotclaude.catalog")).includes("Collections"),
      );
      assert.deepEqual(report(0).findings, []);
      assert.doesNotMatch(
        await command("robotclaude.catalog"),
        /Fixture\.Collections/,
      );
      await compareSources();
      const local = path.join(root, ".venv/Scripts/robotclaude.exe");
      assert.notEqual(local, cli);
      assert.match(await inspect(), /Kern actief/);
      const run = (args) =>
        execFileSync(local, args, {
          cwd: root,
          encoding: "utf8",
          windowsHide: true,
        });
      assert.ok(
        run(["--version"]).includes(require("../../package.json").version),
      );
      assert.deepEqual(
        JSON.parse(run(["check", "imports", ".", "--format", "json"])).findings,
        [],
      );
      assert.deepEqual(
        fs.readFileSync(local),
        fs.readFileSync(path.join(root, "before.bin")),
      );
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
