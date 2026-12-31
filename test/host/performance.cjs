const v = require("vscode");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { setTimeout: sleep } = require("node:timers/promises");
const run = v.commands.executeCommand;
const root = v.workspace.workspaceFolders[0].uri.fsPath;
const now = () => performance.now();

async function until(check) {
  const start = now();
  while (!(await check())) {
    assert.ok(now() - start < 30000, "Timeout " + check);
    await sleep(10);
  }
}
async function open(name, body) {
  const file = path.join(root, "tests", name + ".robot");
  fs.writeFileSync(file, body, { flag: "wx" });
  return v.window.showTextDocument(await v.workspace.openTextDocument(file));
}

exports.run = async () => {
  const extension = v.extensions.getExtension("robotclaude.robotclaude");
  assert.equal(
    path.dirname(extension.extensionPath).toLowerCase(),
    path.join(root, "../extensions").toLowerCase(),
  );
  const result = {
    version: extension.packageJSON.version,
    host: v.version,
    size: path.basename(root),
    routes: {},
  };
  async function measure(name, action) {
    const times = [];
    for (let i = 0; i <= 30; i++) {
      const start = now();
      const cleanup = await action(i);
      const ms = now() - start;
      assert.ok(ms < 10000, "Timeout " + name);
      times.push(ms);
      if (cleanup) await cleanup();
    }
    const first = times.shift();
    times.sort((a, b) => a - b);
    result.routes[name] = [
      first,
      (times[14] + times[15]) / 2,
      times[28],
      times[29],
    ].map((n) => +n.toFixed(1));
    console.log(name, JSON.stringify(result.routes[name]));
  }
  const header = "*** Test Cases ***\nExample\n";
  const cold = now();
  const doc = (
    await open(
      "missing",
      header + "    Log In As Customer\n    Append To List    ${items}    ok\n",
    )
  ).document;
  const missing = () =>
    v.languages
      .getDiagnostics(doc.uri)
      .filter(
        (d) =>
          d.source === "robotcode" &&
          (d.code?.value ?? d.code) === "KeywordNotFound",
      );
  await until(() => missing().length === 2);
  const fixes = (line) =>
    run("vscode.executeCodeActionProvider", doc.uri, doc.lineAt(line).range);
  const auth = "Resource · ../resources/auth.resource";
  const lib = "Library · Collections";
  await until(async () =>
    (await fixes(2)).some((a) => a.title === "Import " + auth),
  );
  result.coldMs = Math.round(now() - cold);
  for (const [line, label] of [
    [2, auth],
    [3, lib],
  ])
    await measure("fix" + line, async () => {
      assert.ok((await fixes(line)).some((a) => a.title === "Import " + label));
    });
  await measure("batch", async () => {
    const pending = run("robotclaude.fixAll");
    await until(
      async () =>
        v.window.tabGroups.activeTabGroup.activeTab?.input instanceof
          v.TabInputTextDiff &&
        (await v.commands.getCommands()).includes("robotclaude.cancelImports"),
    );
    return async () => {
      await run("robotclaude.cancelImports");
      assert.equal(await pending, false);
      await until(
        () =>
          v.window.activeTextEditor?.document === doc && missing().length === 2,
      );
    };
  });
  const prefix = (
    await open("prefix", header + "    Log In As\n    Append To L")
  ).document;
  for (const [line, label] of [
    [2, auth],
    [3, lib],
  ])
    await measure("complete" + line, async () => {
      const list = await run(
        "vscode.executeCompletionItemProvider",
        prefix.uri,
        prefix.lineAt(line).range.end,
      );
      assert.ok(list.items.some((i) => i.label.description === label));
    });
  const editor = await open(
    "review",
    "*** Settings ***\nResource    ../resources/auth.resource\n\n" +
      header +
      "    No Operation\n",
  );
  const warning = (line) =>
    v.languages
      .getDiagnostics(editor.document.uri)
      .some(
        (d) =>
          d.source === "RobotClaude" &&
          d.code === "ImportUnused" &&
          d.range.start.line === line,
      );
  await until(() => warning(1));
  await measure("review", async (i) => {
    assert.ok(
      await editor.edit((b) =>
        i % 2
          ? b.delete(editor.document.lineAt(0).rangeIncludingLineBreak)
          : b.insert(new v.Position(0, 0), "# test\n"),
      ),
    );
    await until(() => warning(i % 2 ? 1 : 2));
  });
  result.hostMiB = Math.round(process.memoryUsage().rss / 2 ** 20);
  result.pythonMiB = Number(
    execFileSync(
      "pwsh",
      [
        "-NoProfile",
        "-Command",
        `[int](((Get-CimInstance Win32_Process -Filter "ParentProcessId=${process.pid} AND Name='python.exe'" | Where-Object { $_.CommandLine -like '*robotclaude.server*' } | Measure-Object WorkingSetSize -Sum).Sum)/1MB)`,
      ],
      { encoding: "utf8" },
    ),
  );
  await run("workbench.action.revertAndCloseActiveEditor");
  fs.writeFileSync(
    path.join(root, "results.json"),
    JSON.stringify(result, null, 2),
  );
  console.log("BENCH", JSON.stringify(result));
};
