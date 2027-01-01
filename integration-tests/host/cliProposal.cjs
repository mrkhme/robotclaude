const v = require("vscode"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const root = v.workspace.workspaceFolders[0].uri.fsPath;
const code = (d) => d.code?.value ?? d.code;
const diag = (doc) =>
  v.languages.getDiagnostics(doc.uri).filter((d) => d.source === "robotcode");
function cliProposal(doc, ...options) {
  const { execFileSync } = require("node:child_process");
  const python = v.workspace
    .getConfiguration("robotcode", doc.uri)
    .get("python");
  const folder = path.dirname(python);
  const cli = path.join(
    folder,
    path.basename(folder).toLowerCase() === "scripts" ? "" : "Scripts",
    "robotclaude.exe",
  );
  const cwd = fs.mkdtempSync(
    path.join(require("node:os").tmpdir(), "rc-repair-"),
  );
  const invoke = (...args) =>
    JSON.parse(
      execFileSync(cli, args, { cwd, windowsHide: true, encoding: "utf8" }),
    );
  try {
    const file = "tests/" + path.basename(doc.fileName);
    fs.mkdirSync(path.join(cwd, "tests"));
    fs.cpSync(path.join(root, "resources"), path.join(cwd, "resources"), {
      recursive: true,
    });
    fs.copyFileSync(path.join(root, file), path.join(cwd, file));
    const libraries = v.workspace
      .getConfiguration("robotclaude", doc.uri)
      .get("libraries");
    if (libraries?.length) {
      assert.deepEqual(libraries, [
        { name: "Collections", libdoc: "Collections.json" },
      ]);
      fs.copyFileSync(
        path.join(root, "Collections.json"),
        path.join(cwd, "Collections.json"),
      );
      fs.writeFileSync(
        path.join(cwd, "pyproject.toml"),
        '[[tool.robotclaude.libraries]]\nname="Collections"\nlibdoc="Collections.json"\n',
      );
    }
    assert.equal(fs.readFileSync(path.join(cwd, file), "utf8"), doc.getText());
    const rows = diag(doc)
      .filter((d) => ["KeywordNotFound", "ResourceNotFound"].includes(code(d)))
      .map((d) => ({
        source: d.source,
        code: code(d),
        range: [
          d.range.start.line,
          d.range.start.character,
          d.range.end.line,
          d.range.end.character,
        ],
      }));
    fs.writeFileSync(
      path.join(cwd, "diagnostics.json"),
      JSON.stringify({
        stamp: invoke("status").stamp,
        files: { [file]: rows },
      }),
    );
    const result = invoke(
      "fix",
      "imports",
      file,
      "--diagnostics",
      "diagnostics.json",
      ...options,
      "--dry-run",
    ).files[0];
    assert.equal(result.applied, false);
    assert.equal(fs.readFileSync(path.join(cwd, file), "utf8"), doc.getText());
    return result.proposal;
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

module.exports = { cliProposal };
