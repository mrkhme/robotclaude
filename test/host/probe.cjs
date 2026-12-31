const v = require("vscode"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const run = v.commands.executeCommand,
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
function until(doc, check) {
  return new Promise((resolve, reject) => {
    const read = () => v.languages.getDiagnostics(doc.uri);
    const sub = v.languages.onDidChangeDiagnostics(() => {
      if (check(read())) finish();
    });
    const timer = setTimeout(
      () =>
        finish(Error("Timeout " + JSON.stringify(read().map((d) => d.code)))),
      35000,
    );
    function finish(e) {
      clearTimeout(timer);
      sub.dispose();
      if (e) reject(e);
      else resolve(read());
    }
    if (check(read())) finish();
  });
}
const code = (d) => d.code?.value ?? d.code;
const missing = (d) =>
  d.source === "robotcode" && code(d) === "KeywordNotFound";
suite("RobotCode", () =>
  test("Proef", async () => {
    const root = v.workspace.workspaceFolders[0].uri.fsPath;
    const text =
      "*** Settings ***\n\n*** Test Cases ***\nLogin\n    Log    ok\n    Log In As Customer\n    Append To List    x    y\n    Log\n";
    for (const [idx, source] of [
      "Resource    ../resources/auth.resource",
      "Library    Collections",
    ].entries()) {
      const file = path.join(
        root,
        "tests",
        idx ? "library.robot" : "probe-login.robot",
      );
      fs.writeFileSync(file, text);
      let start = Date.now();
      const doc = await v.workspace.openTextDocument(file),
        ed = await v.window.showTextDocument(doc);
      console.log("OPEN", doc.languageId, doc.uri.fsPath);
      const both = (ds) =>
        ds.filter(missing).length === 2 &&
        ds.some((d) => d.source === "robotcode" && !missing(d));
      const ds = await until(doc, both);
      console.log(
        "DIAG",
        Date.now() - start,
        JSON.stringify(
          ds.map((d) => [
            d.source,
            code(d),
            d.range.start.line,
            d.range.start.character,
            d.range.end.character,
          ]),
        ),
      );
      const d = ds
        .filter(missing)
        .sort((a, b) => a.range.start.line - b.range.start.line)[idx];
      const actions = await run(
        "vscode.executeCodeActionProvider",
        doc.uri,
        d.range,
      );
      console.log(
        "ACTIONS",
        actions.map((a) => a.title),
      );
      await ed.edit((b) => b.insert(new v.Position(1, 0), source + "\n"));
      await until(
        doc,
        (ds) =>
          ds.filter(missing).length === 1 &&
          ds.some((d) => missing(d) && d.range.start.line === 7 - idx),
      );
      await run("undo");
      assert.equal(doc.getText(), text);
      await until(doc, both);
    }
    await require("./symbols.cjs")();
    const file = path.join(root, "tests", "prefix.robot");
    fs.writeFileSync(file, "*** Test Cases ***\nLogin\n    No Operation\n    ");
    const doc = await v.workspace.openTextDocument(file),
      ed = await v.window.showTextDocument(doc);
    const end = () => doc.lineAt(3).range.end;
    ed.selection = new v.Selection(end(), end());
    for (const [method, name] of [
      ["type", "Log In As Customer"],
      ["paste", "Append To List"],
    ]) {
      const start = Date.now();
      await run(method, { text: name });
      await until(doc, (ds) => ds.some(missing));
      console.log("INPUT", method, Date.now() - start, doc.lineAt(3).text);
      await ed.edit((b) => b.delete(new v.Range(3, 4, 3, end().character)));
      await until(doc, (ds) => !ds.some(missing));
    }
    await run("type", { text: "Log In As" });
    const original = doc.getText();
    const resource = path.join(root, "resources", "auth.resource");
    let valid = true;
    const watcher = v.workspace.createFileSystemWatcher(
      new v.RelativePattern(root, "resources/auth.resource"),
    );
    watcher.onDidChange(() => {
      valid = false;
      void run("hideSuggestWidget");
    });
    const provider = v.languages.registerCompletionItemProvider(
      "robotframework",
      {
        provideCompletionItems(d, pos) {
          if (d !== doc || !valid) return [];
          const item = new v.CompletionItem("Log In As Customer");
          item.range = new v.Range(3, 4, 3, pos.character);
          item.additionalTextEdits = [
            v.TextEdit.insert(
              new v.Position(0, 0),
              "*** Settings ***\nResource    ../resources/auth.resource\n",
            ),
          ];
          item.sortText = "000";
          item.preselect = true;
          return [item];
        },
      },
    );
    try {
      const list = await run(
        "vscode.executeCompletionItemProvider",
        doc.uri,
        end(),
      );
      console.log("ITEMS", list.items.length);
      for (const mode of ["cancel", "accept", "stale"]) {
        await run("editor.action.triggerSuggest");
        await wait(900);
        if (mode === "stale") {
          fs.appendFileSync(resource, "\n# changed\n");
          await wait(1200);
          assert.equal(valid, false);
        }
        await run(
          mode === "cancel" ? "hideSuggestWidget" : "acceptSelectedSuggestion",
        );
        await wait(250);
        console.log("WIDGET", mode, JSON.stringify(doc.getText()));
        if (mode === "accept") {
          assert.equal(
            doc.getText(),
            "*** Settings ***\nResource    ../resources/auth.resource\n" +
              original +
              " Customer",
          );
          await run("undo");
        }
        assert.equal(doc.getText(), original);
      }
    } finally {
      provider.dispose();
      watcher.dispose();
    }
  }),
);
