const v = require("vscode");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const run = v.commands.executeCommand;
const root = v.workspace.workspaceFolders[0].uri.fsPath;
const auth = "Import Resource · ../resources/auth.resource";

async function waitFor(read) {
  const end = Date.now() + 30000;
  while (Date.now() < end) {
    const value = await read();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 180));
  }
  assert.fail("Timeout: " + read);
}

function missing(doc) {
  return v.languages
    .getDiagnostics(doc.uri)
    .find(
      (d) =>
        d.source === "robotcode" &&
        (d.code?.value ?? d.code) === "KeywordNotFound",
    );
}

async function actions(doc) {
  const d = await waitFor(() => missing(doc));
  return run("vscode.executeCodeActionProvider", doc.uri, d.range);
}

function apply(action) {
  assert.ok(action?.command, "Ontbrekende actie");
  return run(action.command.command, ...action.command.arguments);
}

function dryRun(file, content) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "RobotClaude fix "));
  try {
    fs.cpSync(path.join(root, "resources"), path.join(temp, "resources"), {
      recursive: true,
    });
    fs.mkdirSync(path.join(temp, "tests"));
    fs.writeFileSync(path.join(temp, "tests", file), content);
    let suite = file;
    if (file.endsWith(".resource")) {
      suite = "parent.robot";
      fs.writeFileSync(
        path.join(temp, "tests", suite),
        "*** Settings ***\nResource    " +
          file +
          "\n\n*** Test Cases ***\nParent\n    Child Action\n",
      );
    }
    execFileSync(
      v.workspace.getConfiguration("robotcode").get("python") ||
        path.resolve(__dirname, "../../.venv/Scripts/python.exe"),
      [
        "-m",
        "robot",
        "--dryrun",
        "--output",
        "NONE",
        "--log",
        "NONE",
        "--report",
        "NONE",
        "tests/" + suite,
      ],
      { cwd: temp },
    );
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

async function open(file, initial, input, method) {
  const dest = path.join(root, "tests", file);
  fs.writeFileSync(dest, initial, { flag: "wx" });
  const doc = await v.workspace.openTextDocument(dest);
  const editor = await v.window.showTextDocument(doc);
  const end = doc.lineAt(doc.lineCount - 1).range.end;
  editor.selection = new v.Selection(end, end);
  await run(method, { text: input });
  await run("hideSuggestWidget");
  assert.equal(doc.getText(), initial + input);
  assert.ok(await doc.save());
  assert.equal(fs.readFileSync(dest, "utf8"), initial + input);
  return doc;
}

suite("Quick Fix", () => {
  const config = v.workspace.getConfiguration(
    "robotclaude",
    v.workspace.workspaceFolders[0].uri,
  );
  const previous = config.inspect("libraries")?.workspaceValue;
  suiteSetup(async () => {
    await config.update(
      "libraries",
      [{ name: "Collections", libdoc: "Collections.json" }],
      v.ConfigurationTarget.Workspace,
    );
  });
  suiteTeardown(async () => {
    await config.update("libraries", previous, v.ConfigurationTarget.Workspace);
  });

  const initial =
    "*** Settings ***\nResource    ../resources/session.resource\n\n*** Test Cases ***\nCustomer Session\n    Start Session\n    Check Connection\n    ${items}=    Create List\n    ";
  for (const [file, input, title, method] of [
    ["fix-login.robot", "Log In As Customer", auth, "paste"],
    [
      "fix-list.robot",
      "Append To List    ${items}    ok",
      "Import Library · Collections",
      "paste",
    ],
    ["fix-duplicate.robot", "Reset Account", auth, "type"],
    ["fix-child.resource", "Log In As Customer", auth, "paste"],
  ]) {
    test(file, async () => {
      const child = file.endsWith(".resource");
      const base = child
        ? "# Child\n*** Keywords ***\nChild Action\n    "
        : initial;
      const doc = await open(file, base, input, method);
      const original = base + input;
      const dismissed = await actions(doc);
      assert.ok(dismissed.some((a) => a.title === title));
      assert.equal(doc.getText(), original);
      const list = await actions(doc);
      assert.ok(
        list.some((a) => /create keyword/i.test(a.title)),
        JSON.stringify(list.map((a) => a.title)),
      );
      const choices = list.filter((a) =>
        /^Import (Resource|Library) · /.test(a.title),
      );
      assert.deepEqual(
        choices.map((a) => a.title).sort(),
        input === "Reset Account"
          ? ["Import Resource · ../resources/admin.resource", auth]
          : [title],
      );
      assert.equal(doc.getText(), original);
      const action = choices.find((a) => a.title === title);
      await apply(action);
      const line = title.slice("Import ".length).replace(" · ", "    ") + "\n";
      const expected = child
        ? original.replace(
            "*** Keywords ***",
            "*** Settings ***\n" + line + "\n*** Keywords ***",
          )
        : original.replace(
            "\n\n*** Test Cases ***",
            "\n" + line + "\n*** Test Cases ***",
          );
      assert.equal(doc.getText(), expected);
      assert.equal(fs.readFileSync(doc.uri.fsPath, "utf8"), original);
      await waitFor(() => !missing(doc));
      await apply(action);
      assert.equal(doc.getText(), expected);
      dryRun(file, expected);
      const before = {
        version: doc.version,
        focused: v.window.state.focused,
        active: v.window.activeTextEditor?.document.uri.toString(),
        target: doc.uri.toString(),
      };
      assert.ok(before.focused, "Testvenster mist focus vóór Quick Fix-Undo");
      const changes = [];
      const subscription = v.workspace.onDidChangeTextDocument((event) => {
        if (event.document === doc)
          changes.push({
            version: doc.version,
            reason: event.reason,
            matchesOriginal: doc.getText() === original,
          });
      });
      await run("undo");
      console.log("UNDO FOCUS", file, before.focused, v.window.state.focused);
      if (doc.getText() !== original) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        console.log(
          "UNDO DIAGNOSTIEK",
          JSON.stringify({
            before,
            after: {
              version: doc.version,
              focused: v.window.state.focused,
              active: v.window.activeTextEditor?.document.uri.toString(),
              matchesOriginal: doc.getText() === original,
            },
            changes,
          }),
        );
        subscription.dispose();
        assert.fail("Eerste Undo niet direct zichtbaar");
      }
      subscription.dispose();
      assert.ok(
        v.window.state.focused,
        "Testvenster verloor focus tijdens Undo",
      );
      assert.equal(doc.getText(), original);
      await waitFor(() => missing(doc));
    });
  }

  test("verouderde actie en onbekende naam", async () => {
    const doc = await open(
      "fix-stale.robot",
      initial,
      "Log In As Customer",
      "paste",
    );
    const action = (await actions(doc)).find((a) => a.title === auth);
    const editor = v.window.activeTextEditor;
    await editor.edit((b) =>
      b.replace(doc.lineAt(doc.lineCount - 1).range, "    Definitely Unknown"),
    );
    const changed = doc.getText();
    assert.equal(await apply(action), false);
    assert.equal(doc.getText(), changed);
    assert.equal(
      (await actions(doc)).some((a) =>
        /^Import (Resource|Library) · /.test(a.title),
      ),
      false,
    );
    await run("workbench.action.revertAndCloseActiveEditor");
  });
});
module.exports = { dryRun, missing, waitFor, actions, apply };
