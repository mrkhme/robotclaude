const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const demo = path.resolve("examples/demo");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "robotclaude fixtures "));
const suite = path.join(root, "tests/demo.robot");
const python = path.resolve(".venv/Scripts/python.exe");

function dryRun(text, missing) {
  fs.writeFileSync(suite, text);
  const result = spawnSync(
    python,
    [
      "-m",
      "robot",
      "--dryrun",
      "--output",
      "NONE",
      "--log",
      "NONE",
      "--report",
      "NONE",
      suite,
    ],
    { cwd: root, encoding: "utf8" },
  );
  if (result.error) throw result.error;
  const output = result.stdout + result.stderr;
  assert.equal(result.status, missing ? 1 : 0, output);
  assert.ok(!output.includes("[ ERROR ]"), output);
  if (missing)
    assert.ok(
      output.includes(`No keyword with name '${missing}' found`),
      output,
    );
}

try {
  const raw = path.join(root, "Collections.json");
  execFileSync(python, [
    "-m",
    "robot.libdoc",
    "--specdocformat",
    "RAW",
    "Collections",
    raw,
  ]);
  const { specversion, name, version, type, scope, inits, keywords } =
    JSON.parse(fs.readFileSync(raw, "utf8"));
  // Keep public metadata only. Libdoc also writes absolute interpreter paths.
  const metadata = {
    specversion,
    name,
    version,
    type,
    scope,
    inits,
    keywords: keywords.map(({ name, tags }) => ({ name, tags })),
  };
  const catalog = path.resolve("integration-tests/fixtures/Collections.json");
  if (process.argv[2] === "--catalog") {
    fs.writeFileSync(catalog, JSON.stringify(metadata, null, 2) + "\n");
  }
  assert.deepEqual(
    JSON.parse(fs.readFileSync(catalog, "utf8")),
    metadata,
    "Verouderde catalogus. Voer node scripts/robot.cjs --catalog uit.",
  );
  fs.mkdirSync(path.dirname(suite));
  fs.cpSync(path.join(demo, "resources"), path.join(root, "resources"), {
    recursive: true,
  });
  const base = fs
    .readFileSync(path.join(demo, "tests/demo.robot"), "utf8")
    .trimEnd();
  dryRun(base);
  for (const [source, keyword, args] of [
    ["Resource    ../resources/auth.resource", "Log In As Customer", ""],
    ["Library    Collections", "Append To List", "    ${items}    apple"],
    ["Resource    ../resources/auth.resource", "Reset Account", ""],
    ["Resource    ../resources/admin.resource", "Reset Account", ""],
  ]) {
    const text = `${base}\n    ${keyword}${args}\n`;
    dryRun(text, keyword);
    dryRun(text.replace("*** Settings ***", `*** Settings ***\n${source}`));
    console.log(`OK: ${keyword} → ${source}`);
  }
} finally {
  fs.rmSync(root, { recursive: true });
}
