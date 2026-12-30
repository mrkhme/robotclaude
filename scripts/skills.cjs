const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { target, rtk, openspec, ponytail, excluded } = require("../skills.json");

function check(file, text, expected) {
  const actual = createHash("sha256")
    .update(text.replaceAll("\r\n", "\n"))
    .digest("hex");
  if (actual !== expected)
    throw Error(
      file +
        " wijkt af van skills.json. Behoud eigen werk en controleer de revisie.",
    );
}

function restore(file, expected, load) {
  const dest = path.join(target, file);
  if (fs.existsSync(dest))
    return check(file, fs.readFileSync(dest, "utf8"), expected);
  const content = load(file);
  check(file, content, expected);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content, { flag: "wx" });
}

for (const { name, reason } of excluded)
  console.log("Overgeslagen", name, reason);
for (const [file, hash] of Object.entries(rtk.files))
  restore(file, hash, () => {
    throw Error(
      "Herstel met git restore -- .agents/skills/rtk/SKILL.md na controle van lokale wijzigingen.",
    );
  });

const marker = path.join(target, ".openspec-target");
if (fs.existsSync(marker) && fs.readFileSync(marker, "utf8").trim() !== "codex")
  throw Error("Andere OpenSpec-agent gevonden. Controleer .openspec-target.");
let project;
function generate(file) {
  if (!project) {
    fs.mkdirSync(".work", { recursive: true });
    project = fs.mkdtempSync(path.resolve(".work/openspec-"));
    fs.mkdirSync(path.join(project, "openspec"));
    fs.writeFileSync(
      path.join(project, "openspec/config.json"),
      JSON.stringify({ profile: "custom", workflows: openspec.workflows }),
    );
    execFileSync(
      process.execPath,
      [
        "node_modules/@fission-ai/openspec/bin/openspec.js",
        "init",
        project,
        "--scope",
        "project",
        "--tools",
        "codex",
        "--profile",
        "custom",
        "--no-animation",
      ],
      {
        env: {
          ...process.env,
          XDG_CONFIG_HOME: project,
          OPENSPEC_TELEMETRY: "0",
        },
      },
    );
  }
  return fs.readFileSync(path.join(project, target, file), "utf8");
}
for (const [file, hash] of Object.entries(openspec.files))
  restore(file, hash, generate);
if (!fs.existsSync(marker)) fs.writeFileSync(marker, "codex\n", { flag: "wx" });

for (const [file, hash] of Object.entries(ponytail.files)) {
  restore(file, hash, () =>
    execFileSync(
      "curl.exe",
      [
        "--fail",
        "--silent",
        "--show-error",
        "--max-time",
        "45",
        `https://raw.githubusercontent.com/DietrichGebert/ponytail/${ponytail.revision}/skills/${file}`,
      ],
      { encoding: "utf8" },
    ),
  );
}
console.log("Projectskills gecontroleerd in", path.resolve(target));
