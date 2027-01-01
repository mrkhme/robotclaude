// Use only a disposable copy. The original demo stays outside the workspace.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const v = require("vscode");
const run = v.commands.executeCommand;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
exports.run = async () => {
  const root = v.workspace.workspaceFolders[0].uri.fsPath;
  assert.ok(path.basename(root).startsWith("conversion-"));
  const python = path.join(root, "..", "python", "python.exe");
  const file = path.join(root, "tests", "demo.robot");
  const before = fs.readFileSync(file);
  assert.deepEqual(
    before,
    fs.readFileSync(path.join(root, "..", "demo", "tests", "demo.robot")),
  );
  const target = file + ".md";
  async function toggle(source, output) {
    await v.window.showTextDocument(v.Uri.file(source));
    await wait(900);
    const bytes = execFileSync(
      python,
      ["-I", "-m", "robotclaude.cli", "convert", path.relative(root, source)],
      { cwd: root },
    );
    const pending = run("robotclaude.convert");
    const ok = "robotclaude.confirmConversion";
    for (
      let i = 0;
      i < 100 && !(await v.commands.getCommands()).includes(ok);
      i++
    )
      await wait(100);
    await run(ok);
    assert.equal(await pending, true);
    assert.equal(fs.existsSync(source), false);
    assert.deepEqual(fs.readFileSync(output), bytes);
    const result = execFileSync(
      python,
      [
        "-I",
        "-m",
        "robot",
        "--dryrun",
        "--output",
        "NONE",
        "--report",
        "NONE",
        "--log",
        "NONE",
        "--extension",
        "robot:robot.md",
        "tests",
      ],
      { cwd: root, encoding: "utf8" },
    );
    assert.match(result, /1 test, 1 passed/);
    console.log("DEMO conversion", path.basename(output), "CLI en dry-run OK");
  }
  await toggle(file, target);
  await run("undo");
  assert.deepEqual(fs.readFileSync(file), before);
  assert.ok(!fs.existsSync(target));
  await toggle(file, target);
  const text = fs
    .readFileSync(target, "utf8")
    .replace("# demo", "# demo\nEigen toelichting");
  const doc = await v.workspace.openTextDocument(target);
  const edit = new v.WorkspaceEdit();
  edit.replace(
    doc.uri,
    new v.Range(doc.positionAt(0), doc.positionAt(doc.getText().length)),
    text,
  );
  assert.ok(await v.workspace.applyEdit(edit));
  assert.ok(await doc.save());
  await toggle(target, file);
  assert.ok(fs.readFileSync(file, "utf8").includes("# | Eigen toelichting"));
  await toggle(file, target);
  assert.equal(
    fs.readFileSync(target, "utf8").split("Eigen toelichting").length,
    2,
  );
};
