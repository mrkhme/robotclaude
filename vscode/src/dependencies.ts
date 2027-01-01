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
import { join, relative } from "node:path";
import type { Bridge } from "./bridge";

function identity(text: string, mmd: boolean) {
  const marker = (
    mmd
      ? /^%% RobotClaude ([a-f0-9]{64}) ([a-f0-9]{64})\n/
      : /^<!-- RobotClaude ([a-f0-9]{64}) ([a-f0-9]{64}) -->\n/
  ).exec(text);
  if (
    marker &&
    marker[2] ===
      createHash("sha256").update(text.slice(marker[0].length)).digest("hex")
  )
    return marker[1];
}

function timestamp() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    now.getFullYear() +
    "-" +
    pad(now.getMonth() + 1) +
    "-" +
    pad(now.getDate()) +
    "_" +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds())
  );
}

function save(
  root: string,
  directory: string,
  markdown: string,
  target: string,
  name: string,
  mmd: boolean,
  dated: boolean,
) {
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
  const stem = (dated ? timestamp() + "-" : "") + name;
  const extension = mmd ? ".mmd" : ".md";
  let file = join(path, stem + extension);
  const dirty = (filename: string) =>
    v.workspace.textDocuments.some(
      (d) => d.isDirty && d.uri.fsPath.toLowerCase() === filename.toLowerCase(),
    );
  if (dated) {
    for (
      let i = 2;
      lstatSync(file, { throwIfNoEntry: false }) || dirty(file);
      i++
    )
      file = join(path, stem + "-" + i + extension);
  } else {
    const existing = lstatSync(file, { throwIfNoEntry: false });
    if (existing?.isFile() && existing.nlink === 1 && !dirty(file)) {
      const prior = identity(readFileSync(file, "utf8"), mmd);
      if (prior && prior !== target)
        file = join(path, stem + "-" + target.slice(0, 10) + extension);
    }
  }
  const conflict =
    "Bewaar of verplaats de graaf of kies een andere uitvoermap. Het doel is gewijzigd of onveilig.";
  if (dirty(file)) throw Error(conflict);
  const stat = lstatSync(file, { throwIfNoEntry: false });
  if (!stat) {
    writeFileSync(file, markdown, { flag: "wx" });
  } else {
    if (!stat.isFile() || stat.nlink !== 1) throw Error(conflict);
    const old = readFileSync(file, "utf8");
    if (identity(old, mmd) !== target || dated) throw Error(conflict);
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

const levels = ["files", "folders", "keywords"] as const;
const depths = [
  "-1 All dependencies",
  "0 Within selection",
  "1 Direct dependencies",
  "2 Up to 2 steps",
  "3 Up to 3 steps",
];
type Level = (typeof levels)[number];

async function createGraph(
  bridge: Bridge,
  uri?: v.Uri,
  level?: Level,
  depth = -1,
) {
  if (!v.workspace.isTrusted) throw Error("Vertrouw eerst de projectmap.");
  const folders = v.workspace.workspaceFolders ?? [];
  const active = uri ?? v.window.activeTextEditor?.document.uri;
  const folder =
    (active && v.workspace.getWorkspaceFolder(active)) ??
    (!uri && folders.length === 1 ? folders[0] : undefined);
  if (!folder || folder.uri.scheme !== "file")
    throw Error(
      "Open a file in the project you want to generate a dependency graph for.",
    );
  if (!level) {
    const choice = await v.window.showQuickPick(
      levels.map((value) => ({
        label: value[0].toUpperCase() + value.slice(1),
        value,
      })),
      { title: "Create dependency graph · Level" },
    );
    if (!choice) return;
    level = choice.value;
    const distance = await v.window.showQuickPick(depths, {
      title: "Create dependency graph · Depth",
    });
    if (!distance) return;
    depth = depths.indexOf(distance) - 1;
  }
  const start = uri
    ? relative(folder.uri.fsPath, uri.fsPath).replaceAll("\\", "/")
    : "";
  const config = v.workspace.getConfiguration("robotclaude", folder.uri);
  const setting = <T>(key: string, fallback: T) =>
    config.get<T>("dependencyGraph." + key, fallback);
  const directory = setting("outputDirectory", ".graphs");
  const mmd = setting<string>("outputFormat", "MD") === "MMD";
  const dated = setting("timestamp", false);
  const usage = config.get<boolean>("unusedImports.enabled", true) === true;
  const query = () =>
    bridge.query(folder, {
      method: "graph",
      usage,
      level,
      depth,
      ...(start ? { direction: "dependencies" as const, starts: [start] } : {}),
      format: mmd ? "mmd" : "markdown",
      groupByFolder: setting("groupByFolder", true),
      maxKeywordsPerEdge: setting("maxKeywordsPerEdge", 5),
      excludeLibraries: setting<string[]>("excludeLibraries", []),
      excludeResources: setting<string[]>("excludeResources", []),
    });
  const stale = "Project of kern gewijzigd. Maak de projectgraaf opnieuw.";
  const base = await query();
  if (!base?.stamp || base.core.failure)
    throw Error(base?.errors[0]?.message || stale);
  const { markdown } = base;
  if (!base.identity || identity(markdown, mmd) !== base.identity)
    throw Error("Ongeldige projectgraaf ontvangen.");
  const next = await query();
  if (
    !v.workspace.isTrusted ||
    base.core.failure ||
    base.catalog.closed ||
    base.core !== base.catalog.process ||
    base.generation !== base.catalog.generation ||
    next?.core !== base.core ||
    next.stamp !== base.stamp ||
    next.markdown !== markdown
  )
    throw Error(stale);
  const scope = start
    .replace(/\.(robot|resource)$/i, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
  const name =
    (start ? scope || "selection" : "project") +
    "-" +
    level +
    "-depth-" +
    (depth === -1 ? "all" : depth);
  const file = save(
    folder.uri.fsPath,
    directory,
    markdown,
    base.identity,
    name,
    mmd,
    dated,
  );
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
  const register = (
    id: string,
    action: (uri?: v.Uri) => Promise<string | undefined>,
  ) => {
    context.subscriptions.push(
      v.commands.registerCommand(id, (uri?: v.Uri) =>
        action(uri).catch((e) => {
          void v.window.showWarningMessage(e.message);
        }),
      ),
    );
  };
  register("robotclaude.createDependencyGraph", () => createGraph(bridge));
  for (const level of levels) {
    depths.forEach((_, i) =>
      register(
        "robotclaude.graph." + level + "." + (i === 0 ? "all" : i - 1),
        (uri) =>
          createGraph(
            bridge,
            uri ?? v.window.activeTextEditor?.document.uri,
            level,
            i - 1,
          ),
      ),
    );
  }
}
