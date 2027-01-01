const fs = require("node:fs"),
  path = require("node:path"),
  { execFileSync } = require("node:child_process");
const { runTests } = require("@vscode/test-electron");
async function main() {
  const base = fs.mkdtempSync(path.resolve(".vscode-test/discovery-"));
  console.log("PROFILE", base);
  process.env.RC_PROFILE = base;
  execFileSync(process.execPath, ["scripts/host.cjs", "setup"]);
  const h = require("./host.cjs"),
    root = path.join(base, "sample");
  fs.mkdirSync(root);
  const python = path.resolve(".venv/Scripts/python.exe");
  const env = path.join(base, "interpreter");
  execFileSync(python, ["-I", "-m", "venv", "--without-pip", env]);
  const interpreter = path.join(env, "Scripts/python.exe");
  const site = path.join(env, "Lib/site-packages");
  fs.cpSync(".venv/Lib/site-packages/robot", path.join(site, "robot"), {
    recursive: true,
  });
  const marker = path.join(base, "loaded");
  fs.writeFileSync(
    path.join(site, "UnusedProbe.py"),
    "from pathlib import Path\nPath(" +
      JSON.stringify(marker) +
      ").touch()\ndef probe_unused(): pass\n",
  );
  const metadata = path.join(site, "UnusedProbe-1.0.dist-info");
  fs.mkdirSync(metadata);
  fs.writeFileSync(
    path.join(metadata, "METADATA"),
    "Metadata-Version: 2.1\nName: UnusedProbe\nVersion: 1.0\n",
  );
  fs.writeFileSync(path.join(metadata, "RECORD"), "UnusedProbe.py,,\n");
  const settings = path.join(h.base, "data/User/settings.json");
  fs.writeFileSync(
    settings,
    JSON.stringify({
      ...JSON.parse(fs.readFileSync(settings)),
      "python.defaultInterpreterPath": interpreter,
      "robotcode.python": interpreter,
    }),
  );
  fs.writeFileSync(
    path.join(root, "probe.robot"),
    "*** Settings ***\nResource    visible.resource\n*** Test Cases ***\nExample\n    Probe\n*** Keywords ***\nProbe Local\n    No Operation\n",
  );
  for (const key of ["Visible", "Closed"])
    fs.writeFileSync(
      path.join(root, key.toLowerCase() + ".resource"),
      "*** Keywords ***\nProbe " + key + "\n    No Operation\n",
    );
  const { spawnSync } = require("node:child_process");
  for (const [tool, args] of [
    ["Scripts/robotcode.exe", ["--help"]],
    [
      "Scripts/robotcode.exe",
      [
        "--root",
        ".",
        "analyze",
        "code",
        "probe.robot",
        "visible.resource",
        "closed.resource",
      ],
    ],
    [
      "overlap/Scripts/robotcode.exe",
      [
        "--root",
        ".",
        "analyze",
        "code",
        "--collect-unused",
        "probe.robot",
        "visible.resource",
        "closed.resource",
      ],
    ],
    [
      "overlap/Scripts/robocop.exe",
      [
        "check",
        "--skip-gitignore",
        "probe.robot",
        "visible.resource",
        "closed.resource",
      ],
    ],
  ]) {
    const t = Date.now();
    const result = spawnSync(path.resolve(".venv", tool), args, {
      encoding: "utf8",
      cwd: root,
      env: { ...process.env, PYTHONPATH: site, PYTHONUTF8: "1", NO_COLOR: "1" },
    });
    if (result.error) throw result.error;
    const expected = tool.includes("robocop")
      ? 1
      : tool.includes("overlap")
        ? 3
        : args[0] === "--help"
          ? 0
          : 2;
    if (result.status !== expected) throw Error(result.stdout + result.stderr);
    console.log(
      "CLI",
      tool,
      args[0],
      Date.now() - t,
      result.status,
      result.stdout,
      result.stderr,
    );
    if (fs.existsSync(marker)) throw Error("Proeflibrary geladen");
  }
  for (let pass = 0; pass < 2; pass++) {
    await runTests({
      vscodeExecutablePath: h.code,
      launchArgs: [...h.args, root],
      extensionDevelopmentPath: path.resolve("integration-tests/runner"),
      extensionTestsPath: path.resolve("integration-tests/host/discovery.cjs"),
    });
    if (fs.existsSync(marker)) throw Error("Proeflibrary geladen");
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
