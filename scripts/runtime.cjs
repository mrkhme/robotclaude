// Ontwikkelbuild op Windows. De extensie zelf haalt nooit een runtime op.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");

const version = JSON.parse(fs.readFileSync("package.json", "utf8")).version;
fs.copyFileSync("README.md", "vscode/README.md");
const wheel = `robotframework_robotclaude-${version}-py3-none-any.whl`;
const archive = "python-3.13.17-embed-amd64.zip";
const cache = path.resolve(".tools", archive);
const source = `https://www.python.org/ftp/python/3.13.17/${archive}`;
const sha256 =
  "9e35319bffedab8b36ad44d8f377cb4f1733bcec257a0b6d04d94f01486ddb38";
const hash = (file) =>
  createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const dist = path.resolve("dist");
const runtime = path.join(dist, "runtime");
const manifest = { version, source, sha256, files: {} };
fs.mkdirSync(".tools", { recursive: true });
if (!fs.existsSync(cache))
  execFileSync("curl.exe", ["-fsSL", "--remove-on-error", "-o", cache, source]);
if (hash(cache) !== sha256) throw Error("Ongeldige CPython-download: " + cache);
const framework = "robotframework-7.5.1-py3-none-any.whl";
const packageFile = path.resolve(".tools", framework);
const lock = fs
  .readFileSync("requirements.lock", "utf8")
  .split(/\r?\n/)
  .find((line) => line.startsWith("robotframework==7.5.1 "));
if (!lock) throw Error("Robot Framework 7.5.1 ontbreekt in requirements.lock");
if (!fs.existsSync(packageFile)) {
  const requirement = path.resolve(".tools/robotframework-7.5.1.lock");
  fs.writeFileSync(requirement, lock + "\n");
  execFileSync(
    ".venv/Scripts/python.exe",
    [
      "-I",
      "-m",
      "pip",
      "--isolated",
      "download",
      "--dest",
      ".tools",
      "--require-hashes",
      "--no-deps",
      "--only-binary=:all:",
      "-r",
      requirement,
    ],
    { stdio: "inherit" },
  );
}
if (lock !== "robotframework==7.5.1 --hash=sha256:" + hash(packageFile))
  throw Error("Ongeldig Robot Framework-wheel");
const stage = fs.mkdtempSync(path.join(dist, "embed-"));
try {
  execFileSync("tar.exe", ["-xf", cache, "-C", stage]);
  fs.copyFileSync(path.join(dist, wheel), path.join(stage, wheel));
  fs.copyFileSync(packageFile, path.join(stage, framework));
  fs.writeFileSync(
    path.join(stage, "python313._pth"),
    `python313.zip\n${wheel}\n${framework}\n.\n`,
  );
  for (const name of fs.readdirSync(stage))
    manifest.files[name] = hash(path.join(stage, name));
  if (fs.existsSync(runtime)) {
    if (fs.lstatSync(runtime).isSymbolicLink())
      throw Error("Geen runtime via koppeling.");
    for (const name of fs.readdirSync(runtime)) {
      const file = path.join(runtime, name);
      if (!fs.lstatSync(file).isFile())
        throw Error("Onverwachte inhoud: " + file);
      if (!Object.hasOwn(manifest.files, name)) {
        if (!/^robotframework_robotclaude-[\d.]+-py3-none-any\.whl$/.test(name))
          throw Error("Onverwachte inhoud: " + file);
        fs.unlinkSync(file);
      }
    }
  }
  fs.cpSync(stage, runtime, { recursive: true });
  fs.writeFileSync(
    path.join(dist, "runtime.json"),
    JSON.stringify(manifest, null, 2),
  );
} finally {
  fs.rmSync(stage, { force: true, recursive: true });
}

if (process.argv[2]) {
  const installer = path.join(dist, "installer.cjs");
  require("esbuild").buildSync({
    entryPoints: ["vscode/src/runtimeInstall.ts"],
    bundle: true,
    platform: "node",
    outfile: installer,
  });
  const storage = path.resolve(
    process.argv[2],
    "data/User/globalStorage/robotclaude.robotclaude",
  );
  const { managedPython } = require(installer);
  managedPython(storage, manifest)
    .catch(() => managedPython(storage, manifest, runtime))
    .then((python) => console.log("RobotClaude", version, python));
}
