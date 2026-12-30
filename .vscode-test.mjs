import host from "./scripts/host.cjs";
export default {
  files: "test/host/*.cjs",
  useInstallation: { fromPath: host.code },
  workspaceFolder: host.workspace,
  launchArgs: host.args,
  extensionDevelopmentPath: process.env.PACKAGED ? "test/runner" : ".",
  mocha: { timeout: 60000 },
  env: { PACKAGED: process.env.PACKAGED || "" },
};
