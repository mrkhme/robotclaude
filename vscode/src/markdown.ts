import * as v from "vscode";
import { createHash, randomUUID } from "node:crypto";
import {
  accessSync,
  constants,
  lstatSync,
  readFileSync,
  writeFileSync,
  unlinkSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import type { Bridge } from "./bridge";
import { preview } from "./preview";

function verifyTarget(target: v.Uri) {
  if (
    lstatSync(target.fsPath, { throwIfNoEntry: false }) ||
    v.workspace.textDocuments.some(
      (d) =>
        d.uri.scheme === "file" &&
        d.uri.fsPath.toLowerCase() === target.fsPath.toLowerCase(),
    )
  )
    throw Error("Doel bestaat of is al geopend. Controleer " + target.fsPath);
}

function readOptions(context: v.ExtensionContext, uri: v.Uri) {
  const cfg = v.workspace.getConfiguration("robotclaude.markdown", uri);
  const options: Record<string, unknown> = {};
  const prefix = "robotclaude.markdown.";
  for (const key of Object.keys(
    context.extension.packageJSON.contributes.configuration.properties,
  )) {
    if (!key.startsWith(prefix)) continue;
    const name = key.slice(prefix.length);
    const entry = cfg.inspect(name);
    const value = [
      entry?.workspaceFolderValue,
      entry?.workspaceValue,
      entry?.globalValue,
    ].find((x) => x !== undefined);
    if (value !== undefined) options[name] = value;
  }
  return options;
}

function matches(path: string, data: Buffer) {
  try {
    return lstatSync(path).isFile() && readFileSync(path).equals(data);
  } catch {
    return false;
  }
}

async function replace(
  source: v.Uri,
  target: v.Uri,
  before: Buffer,
  after: Buffer,
) {
  const edit = new v.WorkspaceEdit();
  edit.createFile(target, { overwrite: false, contents: after });
  edit.deleteFile(source);
  let created = false;
  const watcher = v.workspace.onDidCreateFiles(({ files }) => {
    if (files.some((f) => f.fsPath === target.fsPath)) created = true;
  });
  try {
    if (!(await v.workspace.applyEdit(edit)))
      throw Error(
        "Schrijffout. Controleer schrijfrechten en eventuele vergrendeling.",
      );
    created = true;
    if (
      lstatSync(source.fsPath, { throwIfNoEntry: false }) ||
      !matches(target.fsPath, after)
    )
      throw Error("Schijfcontrole mislukt.");
    await v.window.showTextDocument(target, { preview: false });
  } catch (error) {
    // WorkspaceEdit with file operations can fail after creating the new file.
    if (!matches(source.fsPath, before)) {
      try {
        writeFileSync(source.fsPath, before, { flag: "wx" });
      } catch {
        const backup = join(tmpdir(), "robotclaude-" + randomUUID() + ".bak");
        writeFileSync(backup, before, { flag: "wx", mode: 0o600 });
        throw Error(
          "Herstelconflict. Vergelijk beide paden met de oorspronkelijke inhoud in " +
            backup,
        );
      }
    }
    if (
      created &&
      matches(target.fsPath, after) &&
      !v.workspace.textDocuments.some(
        (d) => d.uri.fsPath === target.fsPath && d.isDirty,
      )
    )
      unlinkSync(target.fsPath);
    throw Error(
      String(error) +
        " De bron is behouden. Controleer het doel " +
        target.fsPath,
    );
  } finally {
    watcher.dispose();
  }
}

async function convert(
  context: v.ExtensionContext,
  core: Bridge,
  requested?: v.Uri,
) {
  const doc = v.window.activeTextEditor?.document;
  const folder = doc && v.workspace.getWorkspaceFolder(doc.uri);
  if (
    !doc ||
    !folder ||
    doc.uri.scheme !== "file" ||
    !/\.robot(?:\.md)?$/i.test(doc.uri.path) ||
    (requested && requested.toString() !== doc.uri.toString())
  )
    throw Error(
      "Open een lokale .robot- of .robot.md-suite in een projectmap.",
    );
  if (doc.isDirty) throw Error("Sla de suite eerst zelf op.");
  if (!v.workspace.isTrusted) throw Error("Werkruimte niet vertrouwd.");
  const source = doc.uri,
    version = doc.version;
  const target = source.with({
    path: /\.md$/i.test(source.path)
      ? source.path.slice(0, -3)
      : source.path + ".md",
  });
  verifyTarget(target);
  const options = readOptions(context, source);
  const query = () => core.query(folder, { method: "convert", options }, doc);
  const result = await query();
  const stale = Error(
    "Bron, opties of kern gewijzigd. Start de conversie opnieuw.",
  );
  if (!result) throw stale;
  if (result.errors.length)
    throw Error(result.errors.map((e) => e.message).join(" "));
  const process = result.core;
  const current = () => {
    verifyTarget(target);
    accessSync(source.fsPath, constants.W_OK);
    if (
      process.failure ||
      result.catalog.closed ||
      result.catalog.process !== process ||
      result.catalog.generation !== result.generation ||
      doc.isDirty ||
      doc.isClosed ||
      doc.version !== version ||
      v.window.activeTextEditor?.document !== doc ||
      JSON.stringify(readOptions(context, source)) !==
        JSON.stringify(options) ||
      !lstatSync(source.fsPath).isFile()
    )
      throw stale;
    const bytes = readFileSync(source.fsPath);
    if (
      createHash("sha256").update(bytes).digest("hex") !== result.sourceHash ||
      new TextDecoder("utf8", { fatal: true }).decode(bytes) !== doc.getText()
    )
      throw stale;
    return bytes;
  };
  current();
  const after = Buffer.from(result.data, "base64");
  if (!after.length || after.toString("base64") !== result.data)
    throw Error("Ongeldig conversieresultaat.");
  const note = Object.keys(options).length
    ? " · VS Code heeft voorrang " + JSON.stringify(options)
    : "";
  if (
    !(await preview(
      doc,
      new TextDecoder("utf8", { fatal: true }).decode(after),
      { target, note },
    ))
  )
    return false;
  current();
  const latest = await query();
  if (
    latest?.core !== process ||
    latest?.stamp !== result.stamp ||
    latest?.data !== result.data ||
    latest?.sourceHash !== result.sourceHash ||
    latest?.errors.length
  )
    throw stale;
  await replace(source, target, current(), after);
  return true;
}

export function registerMarkdown(context: v.ExtensionContext, core: Bridge) {
  let busy = false;
  context.subscriptions.push(
    v.commands.registerCommand("robotclaude.convert", async (uri?: v.Uri) => {
      if (busy) return false;
      busy = true;
      try {
        return await convert(context, core, uri);
      } catch (e) {
        void v.window.showWarningMessage(
          "RobotClaude · " + (e as Error).message,
        );
        return false;
      } finally {
        busy = false;
      }
    }),
  );
}
