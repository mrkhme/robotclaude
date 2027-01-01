const v = require("vscode"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const run = v.commands.executeCommand;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
exports.run = async () => {
  const root = v.workspace.workspaceFolders[0].uri.fsPath;
  const start = performance.now();
  const doc = await v.workspace.openTextDocument(
    path.join(root, "probe.robot"),
  );
  const editor = await v.window.showTextDocument(doc);
  const pos = doc.lineAt(4).range.end;
  const results = [];
  const keep = (s) => /^Probe /.test(s);
  async function sample(stage) {
    const times = { stage };
    async function timed(key, op) {
      const t = performance.now();
      const value = await op();
      times[key] = [Math.round(performance.now() - t), value];
      return value;
    }
    await timed("completion", async () => {
      const list = await run(
        "vscode.executeCompletionItemProvider",
        doc.uri,
        pos,
      );
      return list.items
        .map((i) => (typeof i.label === "string" ? i.label : i.label.label))
        .filter(keep)
        .sort();
    });
    await timed("document", async () => {
      const result = await run("vscode.executeDocumentSymbolProvider", doc.uri);
      function names(items) {
        return (items ?? []).flatMap((i) => [i.name, ...names(i.children)]);
      }
      return names(result).filter(keep);
    });
    await timed("workspace", async () =>
      (await run("vscode.executeWorkspaceSymbolProvider", "Probe"))
        .filter((i) => keep(i.name))
        .map((i) => [i.name, path.basename(i.location.uri.fsPath)]),
    );
    results.push(times);
    return times;
  }
  for (let i = 0; i < 150; i++) {
    if (
      v.languages.getDiagnostics(doc.uri).some((d) => d.source === "robotcode")
    )
      break;
    await wait(200);
  }
  assert.ok(
    v.languages.getDiagnostics(doc.uri).some((d) => d.source === "robotcode"),
  );
  console.log("READY", Math.round(performance.now() - start));
  await sample("cold");
  await sample("warm");
  const name = doc.lineAt(6);
  assert.equal(name.text, "Probe Local");
  await editor.edit((b) => b.replace(name.range, "Probe Renamed"));
  await wait(1600);
  await sample("dirty");
  await run("undo");
  assert.equal(doc.lineAt(6).text, "Probe Local");
  const closed = path.join(root, "closed.resource");
  if (fs.existsSync(closed)) {
    const late = path.join(root, "late.resource");
    fs.writeFileSync(late, "*** Keywords ***\nProbe Late\n    No Operation\n", {
      flag: "wx",
    });
    await wait(1600);
    await sample("late");
    fs.unlinkSync(closed);
    await wait(1600);
    await sample("deleted");
  }
  console.log("DISCOVERY", JSON.stringify(results));
};
