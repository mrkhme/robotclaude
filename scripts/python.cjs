const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const version = "3.13.17";
const dir = ".tools/python-" + version;
const archive = dir + ".nupkg";
const runtime = path.resolve(dir, "tools/python.exe");
const python = path.resolve(".venv/Scripts/python.exe");
const lock = "requirements.lock";
const core = require("../package.json").version;

function run(file, ...args) {
  execFileSync(file, args, { stdio: "inherit" });
}

function setup() {
  if (!fs.existsSync(runtime)) {
    fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(archive)) {
      run(
        "curl.exe",
        "-fsSL",
        "--remove-on-error",
        "-o",
        archive,
        `https://api.nuget.org/v3-flatcontainer/python/${version}/python.${version}.nupkg`,
      );
    }
    const hash = createHash("sha256")
      .update(fs.readFileSync(archive))
      .digest("hex");
    if (
      hash !==
      "dce409744b088f94c6e37ba41f8100c384c27e029e843237364c602d30d475e5"
    )
      throw new Error(
        "Onjuiste SHA-256. Zet " + archive + " apart en probeer opnieuw.",
      );
    run("tar.exe", "-xf", archive, "-C", dir, "tools");
  }
  if (!fs.existsSync(python)) run(runtime, "-I", "-m", "venv", ".venv");
  run(
    python,
    "-I",
    "-m",
    "pip",
    "--isolated",
    "--disable-pip-version-check",
    "--no-cache-dir",
    "--require-virtualenv",
    "install",
    "--only-binary=:all:",
    "--require-hashes",
    "-r",
    lock,
  );
}

function check() {
  console.log("Python", python);
  const installed = JSON.parse(
    execFileSync(
      python,
      [
        "-I",
        "-c",
        `import platform, sys, json, importlib.metadata as m
if platform.python_version() != "${version}" or sys.prefix == sys.base_prefix:
    sys.exit("Verwacht Python ${version} in .venv")
print(json.dumps({d.name.lower():d.version for d in m.distributions()}))`,
      ],
      { encoding: "utf8" },
    ),
  );
  for (const line of fs.readFileSync(lock, "utf8").trim().split(/\r?\n/)) {
    const [name, expected] = line.split(" ")[0].split("==");
    if (installed[name] !== expected)
      throw new Error(
        `${name} ${installed[name] ?? "ontbreekt"}, verwacht ${expected}`,
      );
  }
  if (installed["robotframework-robotclaude"] !== core)
    throw new Error("RobotClaude " + core + " ontbreekt");
  run(path.resolve(".venv/Scripts/robotclaude.exe"), "--version");
  console.log(
    `Python ${version}, Robot Framework ${installed.robotframework}, RobotCode ${installed.robotcode} OK`,
  );
}

try {
  if (process.platform !== "win32" || process.arch !== "x64")
    throw new Error("Windows x64 vereist voor de vastgelegde Python-runtime.");
  if (process.argv[2] === "setup") setup();
  if (["setup", "build"].includes(process.argv[2])) {
    run(python, "-I", "scripts/wheel.py");
    run(python, "-I", "-m", "pip", "--isolated", "install", "--no-index",
      "--no-deps", "--force-reinstall", "--require-virtualenv",
      `dist/robotframework_robotclaude-${core}-py3-none-any.whl`);
  }
  check();
} catch (error) {
  console.error(
    error.message,
    "\nHerstel lokale Python met npm run setup. Zie docs/developer/python.md.",
  );
  process.exitCode = 1;
}
