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
    ["tests/login.robot", "Test Cases", "../"],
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
        assert.equal(!!fix, !bad);
        assert.equal(completion, !bad);
        if (bad) {
          assert.match(
            await run("robotclaude.catalog"),
            /oud.resource|missingdeeplibrary/i,
          );
          if (bad.startsWith("Library"))
            assert.equal(await run("robotclaude.fixAll"), false);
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
            const result = run("robotclaude.fixAll");
            await waitFor(async () =>
              (await v.commands.getCommands()).includes(
                "robotclaude.confirmImports",
              ),
            );
            await run("robotclaude.confirmImports");
            assert.equal(await result, true);
          }
          if (route === "completion") {
            ed.selection = new v.Selection(end, end);
            await run("editor.action.triggerSuggest");
            await new Promise((r) => setTimeout(r, 900));
            await run("acceptSelectedSuggestion");
          }
          assert.equal(doc.getText(), expected, route);
          await waitFor(() => !missing(doc));
          await run("undo");
          assert.equal(doc.getText(), original);
        }
      });
    }
  }
});
