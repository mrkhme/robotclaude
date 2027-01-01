const v = require("vscode"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const { waitFor, apply } = require("./fixes.cjs");
const run = v.commands.executeCommand,
  root = v.workspace.workspaceFolders[0].uri.fsPath;
const names = ["Repair Alpha", "Repair Beta", "Repair Gamma", "Repair Delta"];
const code = (d) => d.code?.value ?? d.code;
const diag = (doc) =>
  v.languages.getDiagnostics(doc.uri).filter((d) => d.source === "robotcode");
function cliProposal(doc, ...options) {
  const { execFileSync } = require("node:child_process");
  const cli = path.resolve(__dirname, "../../.venv/Scripts/robotclaude.exe");
  const cwd = fs.mkdtempSync(
    path.join(require("node:os").tmpdir(), "rc-repair-"),
  );
  const invoke = (...args) =>
    JSON.parse(
      execFileSync(cli, args, { cwd, windowsHide: true, encoding: "utf8" }),
    );
  try {
    const file = "tests/" + path.basename(doc.fileName);
    fs.mkdirSync(path.join(cwd, "tests"));
    fs.mkdirSync(path.join(cwd, "resources"));
    for (const name of [
      file,
      "resources/auth.resource",
      "resources/authentication.resource",
      "resources/first.resource",
      "resources/last.resource",
    ])
      fs.copyFileSync(path.join(root, name), path.join(cwd, name));
    assert.equal(fs.readFileSync(path.join(cwd, file), "utf8"), doc.getText());
    const rows = diag(doc)
      .filter((d) => ["KeywordNotFound", "ResourceNotFound"].includes(code(d)))
      .map((d) => ({
        source: d.source,
        code: code(d),
        range: [
          d.range.start.line,
          d.range.start.character,
          d.range.end.line,
          d.range.end.character,
        ],
      }));
    fs.writeFileSync(
      path.join(cwd, "diagnostics.json"),
      JSON.stringify({
        stamp: invoke("status").stamp,
        files: { [file]: rows },
      }),
    );
    const result = invoke(
      "fix",
      "imports",
      file,
      "--diagnostics",
      "diagnostics.json",
      ...options,
      "--dry-run",
    ).files[0];
    assert.equal(result.applied, false);
    assert.equal(fs.readFileSync(path.join(cwd, file), "utf8"), doc.getText());
    return result.proposal;
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}
async function open(file, extra = "", split = false) {
  const body = [
    "*** Settings ***",
    "Resource    oud.resource    # bewaar",
    ...(split ? ["Resource    ander.resource"] : []),
    "",
    file.endsWith(".robot") ? "*** Test Cases ***" : "*** Keywords ***",
    "Example",
    ...names.map((s) => "    " + s),
    "    Log",
    extra,
  ].join("\r\n");
  const dest = path.join(root, "tests", file);
  fs.writeFileSync(dest, body, { flag: "wx" });
  const doc = await v.workspace.openTextDocument(dest);
  await v.window.showTextDocument(doc);
  await waitFor(
    () =>
      diag(doc).filter((d) => code(d) === "KeywordNotFound").length ===
      (extra ? 5 : 4),
  );
  return doc;
}
suite("Padherstel", () => {
  suiteSetup(() => {
    for (const [file, keys] of [
      ["authentication", names],
      ["first", names.slice(0, 2)],
      ["last", names.slice(2)],
    ]) {
      fs.writeFileSync(
        path.join(root, "resources", file + ".resource"),
        "*** Keywords ***\n" +
          keys.map((k) => k + "\n    No Operation\n").join(""),
        { flag: "wx" },
      );
    }
  });
  for (const ext of ["robot", "resource"])
    test("diagnose " + ext, async () => {
      const doc = await open("repair." + ext);
      for (const d of diag(doc)) {
        const actions = await run(
          "vscode.executeCodeActionProvider",
          doc.uri,
          d.range,
        );
        console.log(
          "REPAIR",
          ext,
          code(d),
          d.range.start.line,
          d.range.start.character,
          d.range.end.character,
          JSON.stringify(doc.getText(d.range)),
          actions.map((a) => a.title).join("/"),
        );
        if (code(d) !== "ResourceNotFound")
          assert.ok(
            !actions.some((a) => a.title.startsWith("Herstel Resource")),
          );
      }
      const original = doc.getText();
      const expected = cliProposal(
        doc,
        "--replace",
        "2=Resource:resources/authentication.resource",
      ).after;
      const d = diag(doc).find((d) => code(d) === "ResourceNotFound");
      const actions = await run(
        "vscode.executeCodeActionProvider",
        doc.uri,
        d.range,
      );
      const fix = actions.find((a) =>
        a.title.startsWith(
          "Herstel Resource · ../resources/authentication.resource · 4/4",
        ),
      );
      assert.ok(fix, actions.map((a) => a.title).join(","));
      assert.ok(await apply(fix));
      assert.equal(doc.getText(), expected);
      assert.equal(
        doc.getText(),
        original.replace(
          "oud.resource",
          "../resources/authentication.resource",
        ),
      );
      await waitFor(
        () => !diag(doc).some((d) => code(d) === "ResourceNotFound"),
      );
      await run("undo");
      assert.equal(doc.getText(), original);
      assert.equal(await apply(fix), false);
    });
  test("CLI, Quick Fix en Fix All gebruiken dezelfde opgeslagen aanroepen", async () => {
    const file = path.join(root, "tests", "cli-imports.robot");
    const original =
      "*** Test Cases ***\r\nExample\r\n    Log In As Customer\r\n    Append To List    item    waarde\r\n";
    fs.writeFileSync(file, original, { flag: "wx" });
    const doc = await v.workspace.openTextDocument(file);
    await v.window.showTextDocument(doc);
    const missing = () =>
      diag(doc).filter((d) => code(d) === "KeywordNotFound");
    for (const line of [2, 3, undefined]) {
      await waitFor(() => missing().length === 2);
      const options = line === undefined ? [] : ["--line", String(line + 1)];
      const { edit } = cliProposal(doc, ...options);
      if (line === undefined) {
        assert.ok(await run("robotclaude.fixAll"));
      } else {
        const action = await waitFor(async () => {
          const d = missing().find((d) => d.range.start.line === line);
          if (!d) return;
          const actions = await run(
            "vscode.executeCodeActionProvider",
            doc.uri,
            d.range,
          );
          return actions.find(
            (a) =>
              a.title.startsWith("Import ") &&
              a.title.endsWith(" · " + edit.label),
          );
        });
        assert.ok(await apply(action));
      }
      assert.equal(
        doc.getText(),
        original.slice(0, edit.offset) +
          edit.text +
          original.slice(edit.offset),
      );
      // Observe reanalysis before Undo, so the next iteration cannot reuse stale diagnostics.
      await waitFor(() => missing().length === (line === undefined ? 0 : 1));
      await run("undo");
      assert.equal(doc.getText(), original);
    }
  });
  test("splitsing", async () => {
    const doc = await open(
      "split.robot",
      "    Convert To Upper Case    value",
      true,
    );
    const original = doc.getText();
    const pause = () => new Promise((r) => setTimeout(r, 850));
    await run("robotclaude.catalog");
    const cancel = run("robotclaude.fixAll");
    await pause();
    await run("workbench.action.closeQuickOpen");
    assert.equal(await cancel, false);
    const select = async () => {
      const pending = run("robotclaude.fixAll");
      await pause();
      await run("workbench.action.quickOpenSelectNext");
      await run("workbench.action.quickOpenSelectNext");
      for (let i = 0; i < 3; i++) {
        await run("workbench.action.quickOpenSelectNext");
        await run("quickInput.toggleCheckbox");
      }
      await run("workbench.action.acceptSelectedQuickOpenItem");
      await pause();
      return { pending };
    };
    const expired = await select();
    const source = await v.workspace.openTextDocument(
      path.join(root, "resources/first.resource"),
    );
    const change = new v.WorkspaceEdit();
    change.insert(source.uri, new v.Position(0, 0), "# wijziging\r\n");
    assert.ok(await v.workspace.applyEdit(change));
    await run("workbench.action.acceptSelectedQuickOpenItem");
    assert.equal(await expired.pending, false);
    assert.equal(doc.getText(), original);
    await pause();
    const { pending } = await select();
    await run("workbench.action.acceptSelectedQuickOpenItem");
    assert.equal(await pending, true);
    assert.equal(
      doc.getText(),
      original.replace(
        "oud.resource    # bewaar",
        "../resources/first.resource    # bewaar\r\nResource    ../resources/last.resource\r\nLibrary    String",
      ),
    );
    await run("undo");
    assert.equal(doc.getText(), original);
  });
});
