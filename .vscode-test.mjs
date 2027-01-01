import host from "./scripts/host.cjs";
import fs from "node:fs";
import path from "node:path";
const workspace = fs.mkdtempSync(path.join(host.base, "run-"));
fs.cpSync("examples/demo", workspace, { recursive: true });
fs.copyFileSync(
  "integration-tests/fixtures/Collections.json",
  path.join(workspace, "Collections.json"),
);
export default {
  files: process.env.PARITY
    ? "integration-tests/host/parity.cjs"
    : process.env.npm_lifecycle_event === "test:preview"
      ? "integration-tests/host/preview.cjs"
      : process.env.npm_lifecycle_event === "test:trial"
        ? "integration-tests/host/trial.cjs"
        : process.env.MATRIX
          ? "integration-tests/host/{status,fixes,matrix,catalog,usage,fixAll,markdown,dependencies,deep,repair}.cjs"
          : process.env.NO_RC
            ? "integration-tests/host/status.cjs"
            : "integration-tests/host/{status,probe,matrix,catalog,fixes,usage,fixAll,markdown,dependencies,deep,repair}.cjs",
  useInstallation: { fromPath: host.code },
  workspaceFolder: workspace,
  launchArgs: [
    ...host.args,
    ...(process.env.NO_RC ? ["--disable-extension=d-biehl.robotcode"] : []),
  ],
  extensionDevelopmentPath:
    process.env.PACKAGED || process.env.npm_lifecycle_event === "test:trial"
      ? "integration-tests/runner"
      : "vscode",
  mocha: { timeout: 120000 },
  env: {
    NO_CORE: process.env.NO_CORE || "",
    PACKAGED: process.env.PACKAGED || "",
    NO_RC: process.env.NO_RC || "",
  },
};
