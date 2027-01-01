const v = require("vscode"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const { waitFor, missing, actions, apply } = require("./fixes.cjs");
const run = v.commands.executeCommand,
  root = v.workspace.workspaceFolders[0].uri.fsPath;
function write(name, text) {
  const file = path.join(root, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, { flag: "wx" });
  return file;
}
suite("Diepe import", () => {
  const source = "resource/n1/s1/login.resource";
  suiteSetup(() => {
    write(source, "*** Keywords ***\nDeep Login\n    No Operation\n");
  });
  for (const [file, section, prefix] of [
    ["tests/deep-login.robot", "Test Cases", "../"],
    ["other/sub/caller.resource", "Keywords", "../../"],
  ]) {
    for (const bad of [
      "",
      "Resource    oud.resource",
      "Library    MissingDeepLibrary",
    ]) {
      test(file + " " + bad, async () => {
        const original =
          (bad ? "*** Settings ***\n" + bad + "\n\n" : "") +
          "*** " +
          section +
          " ***\nExample\n    Deep Login";
        const doc = await v.workspace.openTextDocument(
          write(
            file.replace(".", bad ? bad.split(" ")[0] + "." : "."),
            original,
          ),
        );
        const ed = await v.window.showTextDocument(doc);
        const fixes = await actions(doc);
        const fix = fixes.find(
          (a) => a.title === "Import Resource · " + prefix + source,
        );
        const end = doc.lineAt(doc.lineCount - 1).range.end;
        ed.selection = new v.Selection(end, end);
        const list = await run(
          "vscode.executeCompletionItemProvider",
          doc.uri,
          end,
        );
        const completion = list.items.some(
          (i) => i.label.description === "Resource · " + prefix + source,
        );
        console.log(
          file,
          bad,
          v.languages
            .getDiagnostics(doc.uri)
            .map((d) => d.code?.value ?? d.code),
          !!fix,
          completion,
        );
        assert.ok(fix);
        assert.ok(completion);
        if (bad) {
          assert.match(
            await run("robotclaude.catalog"),
            /oud.resource|missingdeeplibrary/i,
          );
          if (bad.startsWith("Library")) {
            assert.equal(await run("robotclaude.fixAll"), true);
            assert.equal(
              doc.getText(),
              original.replace(bad, bad + "\nResource    " + prefix + source),
            );
            await run("undo");
            assert.equal(doc.getText(), original);
          }
          return;
        }
        const expected =
          "*** Settings ***\nResource    " +
          prefix +
          source +
          "\n\n" +
          original;
        for (const route of ["fix", "batch", "completion"]) {
          await waitFor(() => missing(doc));
          if (route === "fix") await apply(fix);
          if (route === "batch") {
            assert.equal(await run("robotclaude.fixAll"), true);
          }
          if (route === "completion") {
            // Use a prefix so accepting the item always changes the keyword cell.
            const prefix = end.translate(0, -2);
            assert.ok(await ed.edit((b) => b.delete(new v.Range(prefix, end))));
            ed.selection = new v.Selection(prefix, prefix);
            await waitFor(async () => {
              const result = await run(
                "vscode.executeCompletionItemProvider",
                doc.uri,
                prefix,
              );
              return result.items.some(
                (i) =>
                  i.label.label === "Deep Login" &&
                  i.label.description?.endsWith(source),
              );
            });
            await run("editor.action.triggerSuggest");
            await new Promise((r) => setTimeout(r, 900));
            await run("acceptSelectedSuggestion");
            await waitFor(() => doc.getText() === expected);
          }
          assert.equal(doc.getText(), expected, route);
          await waitFor(() => !missing(doc));
          await run("undo");
          if (route === "completion") {
            assert.equal(doc.getText(), original.slice(0, -2));
            await run("undo");
          }
          assert.equal(doc.getText(), original);
        }
      });
    }
  }
  test("Fix All herstelt een verplaatste resource in een resource", async () => {
    const original =
      "*** Settings ***\nResource    login.resource    # bewaar\n\n*** Keywords ***\nStart Deep Session\n    Deep Login";
    const doc = await v.workspace.openTextDocument(
      write("resource/session.resource", original),
    );
    await v.window.showTextDocument(doc);
    await waitFor(() => missing(doc));
    assert.equal(await run("robotclaude.fixAll"), true);
    assert.equal(
      doc.getText(),
      original.replace("login.resource", "n1/s1/login.resource"),
    );
    await run("undo");
    assert.equal(doc.getText(), original);
  });
});
