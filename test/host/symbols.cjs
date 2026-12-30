const v = require("vscode");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { setTimeout: wait } = require("node:timers/promises");

module.exports = async function measureSymbols() {
  const root = v.workspace.workspaceFolders[0].uri.fsPath;
  const dir = await fs.mkdtemp(path.join(root, "symbols-"));
  const auth = "auth.resource",
    admin = "admin.resource",
    renamed = "renamed.resource";
  const unique = "Probe Log In As Customer",
    shared = "Probe Reset Account";
  const records = {};
  const previous = v.window.activeTextEditor?.document;

  async function sample(stage, source) {
    await wait(1000);
    const expected = source
      ? [
          [unique, source, 1],
          [shared, source, 4],
          [shared, admin, 1],
        ]
      : [[shared, admin, 1]];
    const found = [];
    for (const query of [unique, shared]) {
      const symbols = await v.commands.executeCommand(
        "vscode.executeWorkspaceSymbolProvider",
        query,
      );
      for (const { name, location, kind } of symbols ?? []) {
        found.push([
          name,
          path.relative(dir, location.uri.fsPath),
          location.range?.start.line,
          v.SymbolKind[kind],
        ]);
      }
    }
    found.sort();
    const exact =
      JSON.stringify(found.map((row) => row.slice(0, 3))) ===
      JSON.stringify(expected.sort());
    records[stage] = { exact, found };
  }

  try {
    for (const file of [auth, admin]) {
      const text = await fs.readFile(
        path.join(root, "resources", file),
        "utf8",
      );
      const copy = text.replace(
        /^(Log In As Customer|Reset Account)$/gm,
        "Probe $1",
      );
      const lines = copy.split(/\r?\n/);
      assert.equal(lines[file === auth ? 4 : 1], shared);
      if (file === auth) assert.equal(lines[1], unique);
      await fs.writeFile(path.join(dir, file), copy);
    }
    await sample("closed", auth);
    for (const file of [auth, admin]) {
      await v.window.showTextDocument(v.Uri.file(path.join(dir, file)), {
        preview: false,
      });
    }
    await sample("opened", auth);
    for (const file of [auth, admin]) {
      await v.window.showTextDocument(v.Uri.file(path.join(dir, file)));
      await v.commands.executeCommand("workbench.action.closeActiveEditor");
    }
    await fs.rename(path.join(dir, auth), path.join(dir, renamed));
    await sample("renamed", renamed);
    await fs.unlink(path.join(dir, renamed));
    await sample("deleted");
    console.log("WORKSPACE_SYMBOLS", JSON.stringify(records));
    return records;
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
    if (previous && !previous.isClosed)
      await v.window.showTextDocument(previous);
  }
};
