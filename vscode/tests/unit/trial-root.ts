import { afterAll } from "vitest";
import { cpSync, copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Keep the historical ranking corpus isolated from the interactive demo.
export const trialRoot = mkdtempSync(join(tmpdir(), "robotclaude-trial-"));
afterAll(() => rmSync(trialRoot, { recursive: true, force: true }));
cpSync("examples/demo", trialRoot, { recursive: true });
copyFileSync(
  "integration-tests/fixtures/Collections.json",
  join(trialRoot, "Collections.json"),
);
