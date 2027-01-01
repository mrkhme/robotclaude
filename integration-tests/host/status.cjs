const v = require("vscode"),
  assert = require("node:assert/strict");
suite("Desktop", () =>
  test("Status", async () => {
    const ext = v.extensions.getExtension("robotclaude.robotclaude");
    assert.ok(ext);
    console.log(v.version, process.version, ext.extensionPath);
    if (process.env.RC_TEST_EDITOR)
      assert.equal(v.version, process.env.RC_TEST_EDITOR);
    const expected = process.env.RC_TEST_VERSION || "2.9.0";
    assert.equal(
      ext.extensionPath.toLowerCase() !==
        (
          process.env.RC_TEST_EXTENSION ||
          require("node:path").resolve(__dirname, "../../vscode")
        ).toLowerCase(),
      Boolean(process.env.PACKAGED),
    );
    const missing = process.env.NO_RC === "1";
    assert.equal(
      v.extensions.getExtension("d-biehl.robotcode")?.packageJSON.version,
      missing ? undefined : expected,
    );
    const message = await v.commands.executeCommand("robotclaude.status");
    console.log(message);
    assert.match(
      message,
      process.env.NO_CORE ? /Runtime installeren/ : /Kern actief/,
    );
    assert.ok(
      message.startsWith(
        "RobotClaude " + require("../../package.json").version + " geladen.",
      ),
    );
    if (missing) assert.match(message, /RobotCode ontbreekt/);
    else {
      const label = expected === "2.9.0" ? "" : " (onbeproefd)";
      assert.ok(message.includes(`RobotCode ${expected}${label} `));
      assert.match(message, / (inactief|actief)[.,]/);
    }
  }),
);
