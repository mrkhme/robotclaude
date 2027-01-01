const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { runTests } = require("@vscode/test-electron");

async function main() {
  const source = process.argv[2] || process.env.RC_PROFILE;
  if (!source) throw Error("Geef het pad naar de geïnstalleerde testversie.");
  process.env.RC_PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), "RC-bench-"));
  const { base, ext, args, code } = require("./host.cjs");
  console.log("Meetprofiel", base);
  fs.cpSync(path.join(source, "extensions"), ext, {
    recursive: true,
    filter: (p) => p !== path.join(source, "extensions/extensions.json"),
  });
  const runtime = "data/User/globalStorage/robotclaude.robotclaude";
  if (fs.existsSync(path.join(source, runtime)))
    fs.cpSync(path.join(source, runtime), path.join(base, runtime), {
      recursive: true,
    });
  const settings = "data/User/settings.json";
  const config = JSON.parse(
    fs.readFileSync(path.join(source, settings), "utf8"),
  );
  fs.mkdirSync(path.join(base, "data/User"), { recursive: true });
  fs.writeFileSync(
    path.join(base, settings),
    JSON.stringify({
      ...config,
      "robotclaude.unusedImports.enabled": true,
      "robotclaude.libraries": [
        { name: "Collections", libdoc: "Collections.json" },
      ],
      "files.hotExit": "off",
    }),
  );
  for (const count of [0, 200]) {
    const folder = path.join(base, count ? "large" : "small");
    const resources = path.join(folder, "resources");
    fs.cpSync("examples/demo/resources", resources, { recursive: true });
    fs.copyFileSync(
      "integration-tests/fixtures/Collections.json",
      path.join(folder, "Collections.json"),
    );
    fs.mkdirSync(path.join(folder, "tests"));
    for (let i = 0; i < count; i++)
      fs.writeFileSync(
        path.join(resources, "generated" + i + ".resource"),
        "*** Keywords ***\n" +
          Array.from(
            { length: 20 },
            (_, j) => `Fixture ${i} Item ${j}\n    No Operation\n`,
          ).join(""),
      );
    await runTests({
      vscodeExecutablePath: code,
      launchArgs: [...args, folder],
      extensionDevelopmentPath: path.resolve("integration-tests/runner"),
      extensionTestsPath: path.resolve("integration-tests/host/performance.cjs"),
    });
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
