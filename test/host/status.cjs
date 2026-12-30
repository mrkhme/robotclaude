const v = require("vscode"),
  assert = require("node:assert/strict");
suite("Desktop", () =>
  test("Status", async () => {
    const ext = v.extensions.getExtension("robotclaude.robotclaude");
    assert.ok(ext);
    console.log(v.version, process.version, ext.extensionPath);
    assert.equal(
      ext.extensionPath.toLowerCase() !==
        require("node:path").resolve(__dirname, "../..").toLowerCase(),
      Boolean(process.env.PACKAGED),
    );
    assert.equal(
      v.extensions.getExtension("d-biehl.robotcode")?.packageJSON.version,
      "2.9.0",
    );
    assert.equal(
      await v.commands.executeCommand("robotclaude.status"),
      "RobotClaude " + require("../../package.json").version + " geladen",
    );
  }),
);
