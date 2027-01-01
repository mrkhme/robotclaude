const v = require("vscode"),
  assert = require("node:assert/strict");
suite("Desktop", () =>
  test("Status", async () => {
    const ext = v.extensions.getExtension("robotclaude.robotclaude");
    assert.ok(ext);
    console.log(v.version, process.version, ext.extensionPath);
    assert.equal(
      ext.extensionPath.toLowerCase() !==
        require("node:path").resolve(__dirname, "../../vscode").toLowerCase(),
      Boolean(process.env.PACKAGED),
    );
    const missing = process.env.NO_RC === "1";
    assert.equal(
      v.extensions.getExtension("d-biehl.robotcode")?.packageJSON.version,
      missing ? undefined : "2.9.0",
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
    assert.match(
      message,
      missing ? /RobotCode ontbreekt/ : /RobotCode 2\.9\.0 (inactief|actief)/,
    );
  }),
);
