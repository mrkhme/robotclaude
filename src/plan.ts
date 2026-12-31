import { posix } from "node:path";
import { parse, type Candidate } from "./source";

type ImportSource = Pick<Candidate, "kind" | "path">;

function resourcePath(folder: string, file: string) {
  const path = file.replaceAll("\\", "/");
  if (
    !/\.resource$/i.test(path) ||
    /[:*?"<>|\p{Cc}]|[$@%&]\{| {2}|[^\S ]/u.test(path) ||
    path.split("/").some((part) => !part || /^[ #]|[. ]$/.test(part))
  )
    return;
  const label = posix.relative("/" + folder, "/" + path);
  if (posix.join(folder, label) === path) return label;
}

function importLabel(
  file: string,
  existing: ReturnType<typeof parse>,
  source: ImportSource,
) {
  const folder = posix.dirname(file);
  const { kind, path } = source;
  const label =
    kind === "Resource"
      ? resourcePath(folder, path)
      : /^[a-z_]\w*(?:\.[a-z_]\w*)*$/i.test(path)
        ? path
        : undefined;
  if (!label) return;

  if (kind === "Resource") {
    const dest = posix.join(folder, label).toLowerCase();
    if (
      dest === file.toLowerCase() ||
      existing.resources.some(
        (p) => posix.join(folder, p).toLowerCase() === dest,
      )
    )
      return;
  } else if (
    existing.libraries.some(
      (name) => name.toLowerCase() === label.toLowerCase(),
    )
  )
    return;

  return label;
}

export function plan(
  text: string,
  target: string,
  source: ImportSource,
  ...others: ImportSource[]
) {
  const file = target.replaceAll("\\", "/");
  if (
    !/\.(robot|resource)$/i.test(file) ||
    file.split("/").some((part) => !part || part === "." || part === "..") ||
    file.includes(":")
  )
    return;
  const existing = parse(text);
  if (existing.unsafe) return;
  const rows = [];
  for (const item of [source, ...others]) {
    const label = importLabel(file, existing, item);
    if (!label) return;
    rows.push({ kind: item.kind, label });
  }
  const label = rows[0].label;
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const bom = text.startsWith("\uFEFF") ? 1 : 0;
  const lines = text.slice(bom).split(eol);
  let first: number | undefined;
  let after: number | undefined;
  let settings = false;
  let continuation: boolean | undefined;
  let separator = "    ";
  for (const [i, line] of lines.entries()) {
    if (/[\r\n]/.test(line)) return;
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (line.trimStart().startsWith("*")) {
      const header =
        /^\*{3} *(settings?|variables?|test cases?|tasks?|keywords?|comments?) *\*{3}\s*(?:#.*)?$/i.exec(
          line,
        );
      if (!header) return;
      first ??= i;
      settings = /^settings?$/i.test(header[1]);
      if (settings) {
        if (after !== undefined) return;
        after = i;
      }
      continuation = undefined;
      continue;
    }
    if (first === undefined) return;
    if (!settings) continue;
    if (/^\.\.\.(?:\s|$)/.test(line)) {
      if (continuation === undefined) return;
      if (continuation) after = i;
      continue;
    }
    if (/^\s/.test(line)) return;
    const statement = /^(library|resource|variables)([ \t]+)(\S.*)$/i.exec(
      line,
    );
    continuation = !!statement;
    if (statement) {
      if (statement[2] === " " || statement[3].startsWith("#")) return;
      separator = /^ {2,}$/.test(statement[2]) ? statement[2] : "    ";
      after = i;
    } else if (/^(library|resource|variables)\b/i.test(line)) return;
  }
  if (first === undefined) return;
  const row = rows.map((item) => item.kind + separator + item.label).join(eol);
  const offset =
    bom +
    lines.slice(0, after === undefined ? first : after + 1).join(eol).length;
  if (after === undefined)
    return {
      offset: first ? offset + eol.length : offset,
      text: "*** Settings ***" + eol + row + eol + eol,
      label,
    };
  return { offset, text: eol + row, label };
}
