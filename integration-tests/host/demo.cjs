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
  const version = v.extensions.getExtension("robotclaude.robotclaude")
    .packageJSON.version;
  const terminal = v.window.createTerminal({
    name: "RobotClaude CLI-proef",
    shellPath: "pwsh.exe",
    shellArgs: [
      "-NoProfile",
      "-File",
      path.join(__dirname, "terminal.ps1"),
      version,
      root,
    ],
  });
  try {
    const status = await until(() => terminal.exitStatus);
    assert.equal(status.code, 0, "Geïntegreerde terminal, zie terminal.ps1");
    console.log(
      "TERMINAL",
      root,
      version,
      "Get-Command, hulp, versie en importcontrole OK",
    );
  } finally {
    terminal.dispose();
  }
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

  const orders = await v.workspace.openTextDocument(
    path.join(root, "workshop/tests/shop/orders.robot"),
  );
  const shop = await v.window.showTextDocument(orders);
  const saved = orders.getText();
  const originalPath = "../../resources/shop/orders.resource";
  const moved = saved.replace(originalPath, "../../resources/orders.resource");
  assert.notEqual(moved, saved);
  assert.ok(
    await shop.edit((b) =>
      b.replace(
        orders.lineAt(1).range,
        "Resource    ../../resources/orders.resource",
      ),
    ),
  );
  assert.equal(orders.getText(), moved);
  await until(() =>
    v.languages
      .getDiagnostics(orders.uri)
      .some((d) => (d.code?.value ?? d.code) === "ResourceNotFound"),
  );
  assert.ok(await run("robotclaude.fixAll"));
  assert.equal(orders.getText(), saved);
  await run("undo");
  assert.equal(orders.getText(), moved);
  await run("undo");
  assert.equal(orders.getText(), saved);
  console.log("WORKSHOP padherstel en Undo OK");
  for (const [prefix, keyword, source] of [
    ["Return Or", "Return Order", "returns.resource"],
    ["Connect To Data", "Connect To Database", "DatabaseLibrary"],
    ["Open Conn", "Open Connection", "SSHLibrary"],
  ]) {
    const end = orders.positionAt(saved.trimEnd().length);
    assert.ok(await shop.edit((edit) => edit.insert(end, "\n    " + prefix)));
    const position = new v.Position(end.line + 1, 4 + prefix.length);
    await until(async () => {
      const result = await run(
        "vscode.executeCompletionItemProvider",
        orders.uri,
        position,
      );
      return result.items.some(
        ({ label }) =>
          label.label === keyword && label.description?.includes(source),
      );
    });
    await run("undo");
    assert.equal(orders.getText(), saved);
    console.log("WORKSHOP", keyword, source, "OK");
  }
  assert.ok(!orders.isDirty);
  await v.window.showTextDocument(doc);
  const project = run("robotclaude.createDependencyGraph");
  for (let i = 0; i < 2; i++) {
    await wait(500);
    await run("workbench.action.acceptSelectedQuickOpenItem");
  }
  const all = await project;
  const single = await run("robotclaude.graph.keywords.2", doc.uri);
  assert.match(single, /Start Session/);
  assert.doesNotMatch(single, /auth"]|workshop/);
  for (const [name, graph, options] of [
    ["project-files-depth-all", all, []],
    [
      "tests-demo-keywords-depth-2",
      single,
      [
        "--dependencies",
        "tests/demo.robot",
        "--level",
        "keywords",
        "--depth",
        "2",
      ],
    ],
  ]) {
    const python = path.resolve(root, "../python");
    const expected = require("node:child_process").execFileSync(
      path.join(python, "Scripts", "robotclaude.exe"),
      [
        "graph",
        ".",
        "--usage",
        "--interpreter",
        path.join(python, "python.exe"),
        ...options,
      ],
      { cwd: root, windowsHide: true },
    );
    assert.equal(graph, expected.toString());
    assert.deepEqual(
      fs.readFileSync(path.join(root, ".graphs", name + ".md")),
      expected,
    );
    console.log("GRAPH", name, "CLI OK");
  }
};
