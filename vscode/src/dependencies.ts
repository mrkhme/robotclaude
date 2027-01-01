import * as v from "vscode";
import { createHash, randomUUID } from "node:crypto";
import {
  lstatSync,
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import type { Bridge } from "./bridge";

function valid(markdown: string) {
  const marker = /^<!-- RobotClaude ([a-f0-9]{64}) -->\n/.exec(markdown);
  return (
    marker &&
    marker[1] ===
      createHash("sha256")
        .update(markdown.slice(marker[0].length))
        .digest("hex")
  );
}

function save(root: string, directory: string, markdown: string) {
  const parts = directory === "" ? [] : directory.split(/[\\/]/);
  if (
    parts.some(
      (part) =>
        !part ||
        /[<>:"|?*]|[. ]$/.test(part) ||
        [...part].some((c) => c.charCodeAt(0) < 32) ||
        /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part),
    )
  )
    throw Error("Kies een relatieve uitvoermap binnen het project.");
  let path = root;
  for (const part of ["", ...parts]) {
    path = join(path, part);
    if (part && !lstatSync(path, { throwIfNoEntry: false })) mkdirSync(path);
    if (!lstatSync(path).isDirectory())
      throw Error("Gebruik een projectmap zonder links.");
  }
  const file = join(path, "dependency-graph.md");
  const conflict =
    "Bewaar of verplaats dependency-graph.md of kies een andere uitvoermap. Het doel is gewijzigd of onveilig.";
  if (
    v.workspace.textDocuments.some(
      (d) => d.isDirty && d.uri.fsPath.toLowerCase() === file.toLowerCase(),
    )
  )
    throw Error(conflict);
  const stat = lstatSync(file, { throwIfNoEntry: false });
  if (!stat) {
    writeFileSync(file, markdown, { flag: "wx" });
  } else {
    if (!stat.isFile() || stat.nlink !== 1) throw Error(conflict);
    const old = readFileSync(file, "utf8");
    if (!valid(old)) throw Error(conflict);
    if (old !== markdown) {
      const temp = join(path, randomUUID() + ".tmp");
      writeFileSync(temp, markdown, { flag: "wx" });
      try {
        const now = lstatSync(file);
        if (
          stat.ino !== now.ino ||
          stat.ctimeMs !== now.ctimeMs ||
          now.nlink !== 1
        )
          throw Error(conflict);
        renameSync(temp, file);
      } catch (error) {
        unlinkSync(temp);
        throw error;
      }
    }
  }
  return v.Uri.file(file);
}

async function createGraph(bridge: Bridge, uri?: v.Uri) {
  const folders = v.workspace.workspaceFolders ?? [];
  const active = uri ?? v.window.activeTextEditor?.document.uri;
  const context = active && v.workspace.getWorkspaceFolder(active);
  if (!folders.length || (uri && !context))
    throw Error("Open een lokale projectmap.");
  const folder =
    context ??
    (folders.length === 1
      ? folders[0]
      : await v.window.showWorkspaceFolderPick());
  if (!folder) return;
  const config = v.workspace.getConfiguration("robotclaude", folder.uri);
  const directory = config.get<string>("dependencyGraph.outputDirectory", "");
  const usage = config.get<boolean>("unusedImports.enabled", true) === true;
  const query = () => bridge.query(folder, { method: "graph", usage });
  const stale = "Project of kern gewijzigd. Maak de projectgraaf opnieuw.";
  const base = await query();
  if (!base?.stamp || base.core.failure)
    throw Error(base?.errors[0]?.message || stale);
  const { markdown } = base;
  if (!valid(markdown)) throw Error("Ongeldige projectgraaf ontvangen.");
  const next = await query();
  if (
    !v.workspace.isTrusted ||
    base.core.failure ||
    base.catalog.closed ||
    base.core !== base.catalog.process ||
    base.generation !== base.catalog.generation ||
    next?.core !== base.core ||
    next.stamp !== base.stamp
  )
    throw Error(stale);
  const file = save(folder.uri.fsPath, directory, markdown);
  await v.window.showTextDocument(file, { preview: false });
  if (base.errors.length)
    void v.window.showWarningMessage(
      "RobotClaude · Onvolledige projectgraaf · " + base.errors[0].message,
    );
  return markdown;
}

export function registerDependencies(
  context: v.ExtensionContext,
  bridge: Bridge,
) {
  context.subscriptions.push(
    v.commands.registerCommand(
      "robotclaude.createDependencyGraph",
      (uri?: v.Uri, selected?: v.Uri[]) =>
        createGraph(bridge, uri ?? selected?.[0]).catch((e) => {
          void v.window.showWarningMessage(e.message);
        }),
    ),
  );
}
