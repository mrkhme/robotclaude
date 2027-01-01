const v = require("vscode"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const run = v.commands.executeCommand,
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function accept() {
  assert.ok(v.window.state.focused, "Testvenster mist focus vóór acceptatie");
  await run("acceptSelectedSuggestion");
  await wait(150);
  assert.ok(
    v.window.state.focused,
    "Testvenster verloor focus tijdens acceptatie",
  );
}
const root = v.workspace.workspaceFolders[0].uri.fsPath;
const { dryRun, missing, waitFor } = require("./fixes.cjs");
suite("Completion", () => {
  const cfg = v.workspace.getConfiguration(
    "robotclaude",
    v.workspace.workspaceFolders[0].uri,
  );
  suiteSetup(() =>
    cfg.update(
      "libraries",
      [{ name: "Collections", libdoc: "Collections.json" }],
      v.ConfigurationTarget.Workspace,
    ),
  );
  test("suggesties vóór diagnose en naast RobotCode", async () => {
    const file = path.join(root, "tests", "complete-early.robot");
    const initial = "*** Test Cases ***\nExample\n    ";
    fs.writeFileSync(file, initial, { flag: "wx" });
    const doc = await v.workspace.openTextDocument(file);
    const ed = await v.window.showTextDocument(doc);
    const pos = doc.lineAt(2).range.end;
    ed.selection = new v.Selection(pos, pos);
    await waitFor(async () => {
      const list = await run(
        "vscode.executeCompletionItemProvider",
        doc.uri,
        pos,
      );
      return list && !missing(doc);
    });
    await run("type", { text: "Log" });
    const end = doc.lineAt(2).range.end;
    await waitFor(async () => {
      assert.ok(
        !missing(doc),
        "RobotCode gaf al een ontbrekend-keyworddiagnose",
      );
      const list = await run(
        "vscode.executeCompletionItemProvider",
        doc.uri,
        end,
      );
      assert.ok(
        !missing(doc),
        "RobotCode gaf al een ontbrekend-keyworddiagnose",
      );
      return (
        list.items.some(
          (i) =>
            i.label.label === "Log In As Customer" &&
            i.label.description === "Resource · ../resources/auth.resource",
        ) && list.items.some((i) => (i.label.label ?? i.label) === "Log")
      );
    });
  });

  test("automatische suggestie na typen", async () => {
    const file = path.join(root, "tests", "completion-auto.robot");
    const start = "*** Test Cases ***\nExample\n    Log In A";
    fs.writeFileSync(file, start, { flag: "wx" });
    const doc = await v.workspace.openTextDocument(file);
    const editorConfig = v.workspace.getConfiguration("editor", doc);
    const previous = editorConfig.inspect("quickSuggestions")?.workspaceValue;
    const watcher = v.workspace.createFileSystemWatcher(
      new v.RelativePattern(
        v.workspace.workspaceFolders[0],
        ".vscode/settings.json",
      ),
    );
    let settingsChanged = false;
    watcher.onDidChange(() => (settingsChanged = true));
    watcher.onDidCreate(() => (settingsChanged = true));
    try {
      await editorConfig.update(
        "quickSuggestions",
        { other: "on", comments: "off", strings: "off" },
        v.ConfigurationTarget.Workspace,
      );
      await waitFor(
        () =>
          settingsChanged &&
          v.workspace.getConfiguration("editor", doc).get("quickSuggestions")
            .other === "on",
      );
      const ed = await v.window.showTextDocument(doc);
      const pos = doc.lineAt(2).range.end;
      ed.selection = new v.Selection(pos, pos);
      await waitFor(async () => {
        const list = await run(
          "vscode.executeCompletionItemProvider",
          doc.uri,
          pos,
        );
        return list.items.some(
          (item) =>
            item.label.label === "Log In As Customer" &&
            item.label.description === "Resource · ../resources/auth.resource",
        );
      });
      // Let the newly created settings file and the suite reach both watchers
      // before exercising an actual keystroke in an otherwise stable project.
      await wait(750);
      assert.ok(v.window.state.focused, "Testvenster mist focus vóór typen");
      await run("type", { text: "s" });
      await wait(1500);
      const focused = v.window.state.focused;
      await accept();
      console.log("AUTO FOCUS", focused, v.window.state.focused);
      if (doc.getText() === start + "s") {
        const end = doc.lineAt(2).range.end;
        const list = await run(
          "vscode.executeCompletionItemProvider",
          doc.uri,
          end,
        );
        console.log(
          "AUTO DIAGNOSTIEK",
          JSON.stringify({
            focused: v.window.state.focused,
            active: v.window.activeTextEditor?.document.uri.toString(),
            target: doc.uri.toString(),
            version: doc.version,
            quickSuggestions: v.workspace
              .getConfiguration("editor", doc)
              .get("quickSuggestions"),
            delay: v.workspace
              .getConfiguration("editor", doc)
              .get("quickSuggestionsDelay"),
            candidate: list.items.some(
              (item) =>
                item.label.label === "Log In As Customer" &&
                item.label.description ===
                  "Resource · ../resources/auth.resource",
            ),
          }),
        );
      }
      assert.equal(
        doc.getText(),
        "*** Settings ***\nResource    ../resources/auth.resource\n\n" +
          "*** Test Cases ***\nExample\n    Log In As Customer",
      );
      await run("undo");
      assert.equal(doc.getText(), start + "s");
    } finally {
      watcher.dispose();
      await editorConfig.update(
        "quickSuggestions",
        previous,
        v.ConfigurationTarget.Workspace,
      );
    }
  });

  test("gelijke namen tonen bronnen en verbergen zichtbare import", async () => {
    const file = path.join(root, "tests", "complete-duplicate.robot");
    fs.writeFileSync(file, "*** Test Cases ***\nExample\n    Reset", {
      flag: "wx",
    });
    const doc = await v.workspace.openTextDocument(file);
    const ed = await v.window.showTextDocument(doc);
    const labels = async () => {
      const pos = doc.lineAt(doc.lineCount - 1).range.end;
      const list = await run(
        "vscode.executeCompletionItemProvider",
        doc.uri,
        pos,
      );
      return list.items
        .filter((i) => i.label.label === "Reset Account" && i.label.description)
        .map((i) => i.label.description)
        .filter((s) => s.startsWith("Resource · "))
        .sort();
    };
    await waitFor(async () => (await labels()).length === 2);
    assert.deepEqual(await labels(), [
      "Resource · ../resources/admin.resource",
      "Resource · ../resources/auth.resource",
    ]);
    await ed.edit((b) =>
      b.insert(
        new v.Position(0, 0),
        "*** Settings ***\nResource    ../resources/auth.resource\n\n",
      ),
    );
    await waitFor(async () => (await labels()).length === 0);
    assert.deepEqual(await labels(), []);
  });

  test("wijzigingen sluiten een geopende suggestielijst", async () => {
    const resource = path.join(root, "resources", "completion-stale.resource");
    const file = path.join(root, "tests", "completion-stale.robot");
    const initial = "*** Test Cases ***\nExample\n    Unique Stale";
    fs.writeFileSync(
      resource,
      "*** Keywords ***\nUnique Stale Candidate\n    No Operation\n",
      { flag: "wx" },
    );
    fs.writeFileSync(file, "*** Test Cases ***\nExample\n    ", { flag: "wx" });
    const doc = await v.workspace.openTextDocument(file);
    const ed = await v.window.showTextDocument(doc);
    const end = () => doc.lineAt(doc.lineCount - 1).range.end;
    ed.selection = new v.Selection(end(), end());
    const candidates = async () => {
      const list = await run(
        "vscode.executeCompletionItemProvider",
        doc.uri,
        end(),
      );
      return list.items.filter(
        (item) => item.label.label === "Unique Stale Candidate",
      );
    };
    await run("type", { text: "Uni" });
    const previous = candidates();
    await run("type", { text: "que Stale" });
    await previous;
    assert.equal(doc.getText(), initial);
    await waitFor(async () => (await candidates()).length === 1);
    await run("editor.action.triggerSuggest");
    await wait(800);
    await accept();
    assert.match(
      doc.getText(),
      /Resource    \.\.\/resources\/completion-stale\.resource/,
    );
    await run("undo");
    assert.equal(doc.getText(), initial);

    await run("editor.action.triggerSuggest");
    await wait(800);
    await ed.edit((b) => b.insert(new v.Position(0, 0), "# gewijzigd\n"));
    const changed = doc.getText();
    await accept();
    assert.equal(doc.getText(), changed);
    await run("undo");
    assert.equal(doc.getText(), initial);

    ed.selection = new v.Selection(end(), end());
    await run("editor.action.triggerSuggest");
    await wait(800);
    await ed.edit((b) =>
      b.insert(
        new v.Position(0, 0),
        "*** Settings ***\nResource    ../resources/completion-stale.resource\n\n",
      ),
    );
    const imported = doc.getText();
    await accept();
    assert.equal(doc.getText(), imported);
    await run("undo");
    assert.equal(doc.getText(), initial);

    ed.selection = new v.Selection(end(), end());
    await run("editor.action.triggerSuggest");
    await wait(800);
    fs.unlinkSync(resource);
    await waitFor(async () => (await candidates()).length === 0);
    await accept();
    assert.equal(doc.getText(), initial);
  });

  test("onopgeslagen bronwijziging sluit een geopende suggestielijst", async () => {
    const resource = path.join(
      root,
      "resources",
      "completion-unsaved.resource",
    );
    const file = path.join(root, "tests", "completion-unsaved.robot");
    const initial = "*** Test Cases ***\nExample\n    Unique Unsaved";
    fs.writeFileSync(
      resource,
      "*** Keywords ***\nUnique Unsaved Candidate\n    No Operation\n",
      { flag: "wx" },
    );
    fs.writeFileSync(file, initial, { flag: "wx" });
    const doc = await v.workspace.openTextDocument(file);
    const ed = await v.window.showTextDocument(doc);
    const pos = doc.lineAt(2).range.end;
    ed.selection = new v.Selection(pos, pos);
    const candidates = async () => {
      const list = await run(
        "vscode.executeCompletionItemProvider",
        doc.uri,
        pos,
      );
      return list.items.filter(
        (item) => item.label.label === "Unique Unsaved Candidate",
      );
    };
    await waitFor(async () => (await candidates()).length === 1);
    await run("editor.action.triggerSuggest");
    await wait(800);
    const source = await v.workspace.openTextDocument(resource);
    const edit = new v.WorkspaceEdit();
    edit.replace(source.uri, source.lineAt(1).range, "Renamed Candidate");
    assert.ok(await v.workspace.applyEdit(edit));
    assert.ok(source.isDirty);
    await waitFor(async () => (await candidates()).length === 0);
    await accept();
    assert.equal(doc.getText(), initial);
  });

  test("verwijderde bron vóór het bestandsevent en Undo", async () => {
    const resource = path.join(root, "resources", "completion-race.resource");
    const file = path.join(root, "tests", "completion-race.robot");
    const original = "*** Test Cases ***\nExample\n    Unique Race";
    fs.writeFileSync(
      resource,
      "*** Keywords ***\nUnique Race Candidate\n    No Operation\n",
      { flag: "wx" },
    );
    fs.writeFileSync(file, original, { flag: "wx" });
    const doc = await v.workspace.openTextDocument(file);
    const ed = await v.window.showTextDocument(doc);
    const pos = doc.lineAt(2).range.end;
    ed.selection = new v.Selection(pos, pos);
    await waitFor(async () => {
      const list = await run(
        "vscode.executeCompletionItemProvider",
        doc.uri,
        pos,
      );
      return list.items.some(
        (item) => item.label.label === "Unique Race Candidate",
      );
    });
    await run("editor.action.triggerSuggest");
    await wait(800);
    fs.unlinkSync(resource);
    await accept();
    if (doc.getText() !== original) {
      assert.equal(
        doc.getText(),
        "*** Settings ***\nResource    ../resources/completion-race.resource\n\n" +
          "*** Test Cases ***\nExample\n    Unique Race Candidate",
      );
      await run("undo");
      assert.equal(doc.getText(), original);
      console.log("COMPLETION RACE: volledige bewerking en Undo");
    } else {
      console.log("COMPLETION RACE: lijst tijdig gesloten");
    }
  });

  test("meet warme completion met en zonder RobotClaude", async () => {
    const file = path.join(root, "tests", "completion-timing.robot");
    fs.writeFileSync(file, "*** Test Cases ***\nExample\n    Log", {
      flag: "wx",
    });
    const doc = await v.workspace.openTextDocument(file);
    await v.window.showTextDocument(doc);
    const pos = doc.lineAt(2).range.end;
    const previous = cfg.inspect("completion.enabled")?.workspaceValue;
    const results = {};
    try {
      for (const enabled of [false, true]) {
        await cfg.update(
          "completion.enabled",
          enabled,
          v.ConfigurationTarget.Workspace,
        );
        const times = [];
        for (let i = 0; i < 35; i++) {
          const start = performance.now();
          const list = await run(
            "vscode.executeCompletionItemProvider",
            doc.uri,
            pos,
          );
          const elapsed = performance.now() - start;
          if (i >= 5) times.push(elapsed);
          if (i === 34) {
            assert.equal(
              list.items.some(
                (item) => item.label.label === "Log In As Customer",
              ),
              enabled,
            );
            assert.ok(
              list.items.some(
                (item) => (item.label.label ?? item.label) === "Log",
              ),
            );
          }
        }
        times.sort((a, b) => a - b);
        results[enabled ? "aan" : "uit"] =
          times[Math.ceil(times.length * 0.95) - 1];
      }
      console.log("COMPLETION P95 ms", JSON.stringify(results));
    } finally {
      await cfg.update(
        "completion.enabled",
        previous,
        v.ConfigurationTarget.Workspace,
      );
    }
  });

  for (const lib of [false, true])
    for (const settings of [true, false]) {
      const file = "complete-" + lib + "-" + settings + ".robot";
      test(file, async () => {
        const head = settings
          ? "*** Settings ***\nResource    ../resources/session.resource\n\n"
          : "";
        const start =
          head +
          "*** Test Cases ***\nExample\n    ${items}=    Create List\n    ";
        const call = lib ? "Append To List" : "Log In As Customer",
          prefix = lib ? "Append To" : "Log In As",
          args = lib ? "    ${items}    ok" : "";
        const original = start + prefix + args;
        const dest = path.join(root, "tests", file);
        fs.writeFileSync(dest, original);
        const doc = await v.workspace.openTextDocument(dest),
          ed = await v.window.showTextDocument(doc);
        const pos = doc.positionAt(start.length + prefix.length);
        ed.selection = new v.Selection(pos, pos);
        await waitFor(() => missing(doc));
        const list = await run(
          "vscode.executeCompletionItemProvider",
          doc.uri,
          pos,
        );
        const source = lib
          ? "Library · Collections"
          : "Resource · ../resources/auth.resource";
        assert.ok(
          list.items.some(
            (i) => i.label.description === source && i.label.label === call,
          ),
          source,
        );
        await run("editor.action.triggerSuggest");
        await wait(750);
        await run("hideSuggestWidget");
        assert.equal(doc.getText(), original);
        await run("editor.action.triggerSuggest");
        await wait(800);
        await accept();
        const row = source.replace(" · ", "    ");
        const expected =
          (settings ? head.trimEnd() : "*** Settings ***") +
          "\n" +
          row +
          "\n\n" +
          start.slice(head.length) +
          call +
          args;
        assert.equal(doc.getText(), expected);
        await waitFor(() => !missing(doc));
        dryRun(file, expected);
        await run("undo");
        assert.equal(doc.getText(), original);
      });
    }
});
