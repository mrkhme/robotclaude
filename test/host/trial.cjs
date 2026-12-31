// This command exists only inside the isolated Mocha test host.
const v = require("vscode"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { trial, double } = require("../../dist/trial.cjs");
const root = v.workspace.workspaceFolders[0].uri.fsPath;
const command = "robotclaude.test.rank";
const run = v.commands.executeCommand;

suite("Lokale testdubbel", () => {
  test("expliciete opdracht, weigering, toestemming en aparte diff", async () => {
    const file = path.join(root, "tests", "trial.robot");
    const text = "*** Test Cases ***\nLogin\n    Login";
    fs.writeFileSync(file, text, { flag: "wx" });
    const doc = await v.workspace.openTextDocument(file);
    const editor = await v.window.showTextDocument(doc);
    const src = await v.workspace.openTextDocument(
      path.join(root, "resources", "auth.resource"),
    );
    const config = v.workspace.getConfiguration("robotclaude", doc);
    const flag = "experimentalRanking";
    const question = "Log In As Customer " + randomUUID();
    const credential = randomUUID();
    const controller = new AbortController();
    let requests = 0,
      fields = 0,
      consent = false,
      confirm = false,
      shown,
      answer;
    const enabled = () =>
      v.workspace.getConfiguration("robotclaude", doc).get(flag, false);
    const snapshot = () => ({
      target:
        doc.uri.fsPath === v.window.activeTextEditor?.document.uri.fsPath
          ? "tests/trial.robot"
          : "",
      text: doc.getText(),
      line: 2,
      version: doc.version,
      items: src.getText().includes("Log In As Customer")
        ? [
            {
              name: "Log In As Customer",
              kind: "Resource",
              path: "resources/auth.resource",
              revision: src.version,
              id: "private",
              line: 1,
              normalized: "loginascustomer",
            },
          ]
        : [],
    });
    const events = [];
    const registration = v.commands.registerCommand(command, () =>
      trial({
        enabled,
        trusted: () => v.workspace.isTrusted,
        signal: controller.signal,
        snapshot,
        question: async () => {
          fields++;
          return question;
        },
        showLocal: async (items) => {
          events.push("local");
          assert.equal(items[0].path, "resources/auth.resource");
        },
        consent: async (payload) => {
          events.push("consent");
          shown = payload;
          return consent;
        },
        request: async (payload, signal) => {
          requests++;
          assert.equal(signal.aborted, false);
          assert.equal(shown, payload);
          assert.equal(payload.includes(credential), false);
          answer = await double(payload);
          return answer;
        },
        select: async (items) => items[0],
        confirm: async (before, after, source) => {
          events.push("diff");
          assert.equal(before, text);
          assert.equal(source, "resources/auth.resource");
          assert.equal(
            after,
            "*** Settings ***\nResource    ../resources/auth.resource\n\n*** Test Cases ***\nLogin\n    Log In As Customer",
          );
          return confirm;
        },
        apply: async (before, after) =>
          editor === v.window.activeTextEditor &&
          doc.version === before.version &&
          editor.edit((b) =>
            b.replace(
              new v.Range(
                doc.positionAt(0),
                doc.positionAt(before.text.length),
              ),
              after,
            ),
          ),
      }),
    );
    try {
      assert.equal(enabled(), false);
      await run(command);
      assert.equal(fields, 0);
      await config.update(flag, true, v.ConfigurationTarget.Workspace);
      await run(command);
      assert.equal(requests, 0);
      consent = true;
      await run(command);
      assert.equal(requests, 1);
      assert.equal(doc.getText(), text);
      assert.deepEqual(events, [
        "local",
        "consent",
        "local",
        "consent",
        "diff",
      ]);
      confirm = true;
      await run(command);
      assert.equal(requests, 2);
      assert.match(doc.getText(), /Resource    ..\/resources\/auth.resource/);
      assert.equal(fs.readFileSync(file, "utf8"), text);
      await config.update(flag, false, v.ConfigurationTarget.Workspace);
      await run(command);
      assert.equal(requests, 2);
      const logs = path.resolve(root, "../data/logs");
      for (const folder of [root, logs]) {
        let checked = 0;
        for (const f of fs.readdirSync(folder, {
          recursive: true,
          withFileTypes: true,
        })) {
          if (!f.isFile()) continue;
          const bytes = fs.readFileSync(path.join(f.parentPath, f.name));
          checked++;
          for (const marker of [question, answer, credential])
            assert.equal(bytes.includes(marker), false, "Onverwachte opslag");
        }
        assert.ok(checked > 0);
        console.log("Controle opslag", checked, "bestanden");
      }
    } finally {
      registration.dispose();
      await config.update(flag, undefined, v.ConfigurationTarget.Workspace);
      await run("workbench.action.revertAndCloseActiveEditor");
    }
  });
});
