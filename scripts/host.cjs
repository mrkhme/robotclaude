const fs = require("node:fs"),
  path = require("node:path"),
  { execFileSync } = require("node:child_process");
const code = path.resolve(
  execFileSync("where.exe", ["code.cmd"], { encoding: "utf8" })
    .trim()
    .split(/\r?\n/)[0],
  "../../Code.exe",
);
const python = path.resolve(".venv/Scripts/python.exe");
const base =
  process.env.RC_PROFILE ||
  path.resolve(".vscode-test", process.env.PACKAGED ? "package" : "dev");
const data = path.join(base, "data"),
  ext = path.join(base, "extensions"),
  workspace = path.join(base, "demo");
const args = [
  "--user-data-dir=" + data,
  "--extensions-dir=" + ext,
  "--disable-updates",
  "--disable-telemetry",
  "--disable-workspace-trust",
  "--disable-extension=GitHub.copilot-chat",
  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost",
  "--skip-welcome",
  "--skip-release-notes",
];
module.exports = { args, code, workspace, base, ext };
if (require.main === module) {
  const setup = process.argv[2] === "setup";
  const versions = [
    "d-biehl.robotcode-2.9.0",
    "ms-python.debugpy-2026.6.0-win32-x64",
    "ms-python.python-2026.14.0-win32-x64",
  ];
  if (setup) {
    fs.mkdirSync(path.join(data, "User"), { recursive: true });
    fs.mkdirSync(ext, { recursive: true });
    const settings = path.join(data, "User/settings.json");
    if (!fs.existsSync(settings))
      fs.writeFileSync(
        settings,
        JSON.stringify({
          "chat.disableAIFeatures": true,
          "python.defaultInterpreterPath": python,
          "robotcode.python": python,
          "extensions.autoUpdate": false,
          "extensions.autoCheckUpdates": false,
          "telemetry.telemetryLevel": "off",
          "update.mode": "none",
          "git.enabled": false,
          "workbench.startupEditor": "none",
        }),
      );
    for (const dir of versions) {
      const src = path.join(require("os").homedir(), ".vscode/extensions", dir);
      if (fs.existsSync(path.join(ext, dir))) continue;
      if (fs.existsSync(src))
        fs.cpSync(src, path.join(ext, dir), { recursive: true });
      else
        execFileSync(
          "pwsh",
          [
            "-NoProfile",
            "-Command",
            "code --user-data-dir=$env:RC_DATA --extensions-dir=$env:RC_EXT --install-extension $env:RC_ID --do-not-include-pack-dependencies",
          ],
          {
            env: {
              ...process.env,
              RC_DATA: data,
              RC_EXT: ext,
              RC_ID: dir.replace("-win32-x64", "").replace(/-(?=\d)/, "@"),
            },
            stdio: "inherit",
          },
        );
    }
    if (!fs.existsSync(workspace))
      fs.cpSync("examples/demo", workspace, {
        recursive: true,
        filter: (file) => path.basename(file) !== "Collections.json",
      });
  }
  for (const f of [
    code,
    ...versions.map((d) => path.join(ext, d, "package.json")),
    "node_modules/.bin/openspec.cmd",
  ]) {
    console.log(
      fs.existsSync(f)
        ? "OK"
        : "Ontbreekt, herstel met npm ci en npm run setup",
      f,
    );
    if (!fs.existsSync(f)) process.exitCode = 1;
  }
  console.log(
    "Node",
    process.version,
    "npm",
    process.env.npm_config_user_agent,
    execFileSync("git", ["--version"], { encoding: "utf8" }),
  );
}
