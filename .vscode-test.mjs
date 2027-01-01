import host from "./scripts/host.cjs";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const workspace = fs.mkdtempSync(path.join(host.base, "run-"));
fs.cpSync("examples/demo", workspace, { recursive: true });
fs.copyFileSync(
  "integration-tests/fixtures/Collections.json",
  path.join(workspace, "Collections.json"),
);
if (process.env.PARITY) {
  const environment = path.join(workspace, ".venv");
  const version = JSON.parse(fs.readFileSync("package.json", "utf8")).version;
  execFileSync(".tools/python-3.13.17/tools/python.exe", [
    "-I",
    "-m",
    "venv",
    environment,
  ]);
  execFileSync(path.join(environment, "Scripts/python.exe"), [
    "-I",
    "-m",
    "pip",
    "--isolated",
    "--disable-pip-version-check",
    "install",
    "--no-index",
    "dist/runtime/robotframework-7.5.1-py3-none-any.whl",
    `dist/robotframework_robotclaude-${version}-py3-none-any.whl`,
  ]);
  fs.copyFileSync(
    path.join(environment, "Scripts/robotclaude.exe"),
    path.join(workspace, "before.bin"),
  );
}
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
  useInstallation: { fromPath: process.env.RC_TEST_CODE || host.code },
  workspaceFolder: workspace,
  launchArgs: [
    ...host.args,
    ...(process.env.NO_RC ? ["--disable-extension=d-biehl.robotcode"] : []),
  ],
  extensionDevelopmentPath:
    process.env.PACKAGED || process.env.npm_lifecycle_event === "test:trial"
      ? "integration-tests/runner"
      : process.env.RC_TEST_EXTENSION || "vscode",
  mocha: { timeout: 120000 },
  env: {
    RC_TEST_EDITOR: process.env.RC_TEST_EDITOR || "",
    RC_TEST_VERSION: process.env.RC_TEST_VERSION || "",
    RC_TEST_EXTENSION: process.env.RC_TEST_EXTENSION || "",
    NO_CORE: process.env.NO_CORE || "",
    PACKAGED: process.env.PACKAGED || "",
    NO_RC: process.env.NO_RC || "",
  },
};
