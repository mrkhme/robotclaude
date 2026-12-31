import { posix } from "node:path";
import { normalize } from "./search";
import type { Source } from "./source";

export type Finding = {
  file: string;
  line: number;
  text: string;
  reason?: string;
};
type Edge = Finding & { id: string };
type Unit = {
  unknownSection?: boolean;
  imports: Edge[];
  names: string[];
  calls: string[];
  reason?: string;
};

function inspect(file: string, text: string): Unit {
  const unit: Unit = { imports: [], names: [], calls: [] };
  let section = "",
    settings = false;
  for (const [line, raw] of text.split(/\r?\n/).entries()) {
    const row = raw.trim();
    if (!row || row.startsWith("#")) continue;
    if (row.startsWith("*")) {
      section = normalize(row.replace(/^\*+|\*+$/g, "")).replace(/s$/, "");
      if (
        !["setting", "keyword", "testcase", "task", "comment"].includes(
          section,
        ) ||
        (section === "setting" && settings) ||
        /^\s/.test(raw)
      ) {
        unit.unknownSection = true;
        unit.reason = "Onbekende of dubbele sectie of variabelen";
      }
      settings ||= section === "setting";
      continue;
    }
    if (section === "comment") continue;
    const cells = row.split(/ {2,}|\t+/).map((cell) => cell.trim());
    const key = normalize(cells[0]);
    if (
      !section ||
      row.startsWith("|") ||
      key === "..." ||
      /[\\\uFFFD\p{Cc}]|[^\S \t]/u.test(row)
    )
      unit.reason = "Niet-ondersteunde syntax of vervolgregel";
    if (section === "setting" && (key === "resource" || key === "library")) {
      if (!/^(resource|library)$/i.test(cells[0]))
        unit.reason = "Onbekende importvorm";
      const target = cells[1] ?? "";
      const id =
        key === "resource"
          ? posix.join(posix.dirname(file), target)
          : "lib:" + target;
      if (
        cells.length !== 2 ||
        !target ||
        /[$@%&]\{|^[/#]|:/.test(target) ||
        /^\s/.test(raw) ||
        unit.imports.some((i) => i.id === id)
      )
        unit.reason =
          "Onzeker pad, argument, alias, commentaar of dubbele import";
      unit.imports.push({ file, line, text: raw, id });
      continue;
    }
    if (section === "keyword" && !/^\s/.test(raw)) {
      if (cells.length !== 1 || /[$@%&]\{/.test(row))
        unit.reason = "Onbekende keyworddefinitie";
      unit.names.push(key);
      continue;
    }
    if (
      (section === "setting" && key === "variable") ||
      key === "variables" ||
      /template/.test(key)
    )
      unit.reason = "Variabelen of template";
    let index = 0;
    while (index < cells.length && /^[$@&]\{[^{}]+\}\s*=?$/.test(cells[index]))
      index++;
    const call = normalize(cells[index] ?? "");
    if (
      /runkeyword|repeatkeyword|waituntilkeywordsucceeds|importresource|importlibrary|importvariables|evaluate|callmethod/.test(
        normalize(row),
      ) ||
      /[$@%&]\{/.test(call) ||
      (index && !call) ||
      /^(if|else|elseif|var|for|while|try|except|group)$/.test(call) ||
      ((key.endsWith("setup") ||
        key.endsWith("teardown") ||
        key === "[setup]" ||
        key === "[teardown]") &&
        /[$@%&]\{/.test(cells[1] ?? ""))
    )
      unit.reason = "Dynamische aanroep of niet-ondersteunde instructie";
    // Ook gekwalificeerde namen, setups en mogelijke argumenttreffers behouden.
    unit.calls.push(...cells.map(normalize));
  }
  return unit;
}

export function review(
  files: Map<string, string>,
  libs: Source[],
  incomplete?: string,
): Finding[] {
  const units = new Map<string, Unit>();
  let hiddenConsumer: string | undefined;
  for (const [file, text] of files) {
    const unit = inspect(file, text);
    units.set(file, unit);
    // Een niet-opgelost pad kan een inkomende verbinding verbergen.
    if (
      unit.imports.some((e) => !e.id.startsWith("lib:") && !files.has(e.id)) ||
      /importresource|^\s*\||^\s*language:|^\s*\.\.\./m.test(normalize(text)) ||
      unit.unknownSection
    )
      hiddenConsumer ??= "Mogelijke onbekende gebruiker in " + file;
  }
  for (const lib of libs)
    units.set("lib:" + lib.path, {
      imports: [],
      calls: [],
      names: lib.keywords.map((k) => normalize(k.name)),
      reason: lib.keywords.some((k) => /[$@%&]\{/.test(k.name))
        ? "Dynamische librarynaam"
        : undefined,
    });
  const cache = new Map<string, Set<string>>();
  function closure(file: string, stack = new Set<string>()): Set<string> {
    const known = cache.get(file);
    if (known) return known;
    const result = new Set([file]);
    const unit = units.get(file);
    if (!unit) return result;
    if (stack.has(file) || stack.size >= 128) {
      unit.reason = "Cyclus of te diepe importketen";
      return result;
    }
    stack.add(file);
    for (const edge of unit.imports)
      for (const id of closure(edge.id, stack)) result.add(id);
    stack.delete(file);
    cache.set(file, result);
    return result;
  }
  // Een suite kan ook vanuit een tweede resource een transitieve naam gebruiken.
  const contexts = new Map<string, Set<string>>();
  for (const root of files.keys()) {
    const scope = closure(root);
    for (const file of scope) {
      if (!files.has(file)) continue;
      const context = contexts.get(file) ?? new Set<string>();
      for (const id of scope) context.add(id);
      contexts.set(file, context);
    }
  }
  const findings: Finding[] = [];
  for (const [file, context] of contexts) {
    const unit = units.get(file)!;
    if (!unit.imports.length) continue;
    let reason =
      incomplete ?? (file.endsWith(".resource") ? hiddenConsumer : undefined);
    if (/(^|\/)__init__\.robot$/i.test(file)) reason = "Suite-initialisatie";
    const calls = new Set<string>();
    for (const id of context) {
      const other = units.get(id);
      if (!other) reason ??= "Onbekende bron: " + id;
      else {
        if (other.reason) reason ??= id + " · " + other.reason;
        for (const call of other.calls) {
          calls.add(call);
          const plain = call.replace(/^(given|when|then|and|but)/, "");
          calls.add(plain);
          for (let i = call.indexOf("."); i >= 0; i = call.indexOf(".", i + 1))
            calls.add(call.slice(i + 1));
        }
      }
    }
    for (const { line, text, id } of unit.imports) {
      const used = [...closure(id)].some((dep) =>
        units.get(dep)?.names.some((name) => calls.has(name)),
      );
      if (reason || !used) findings.push({ file, line, text, reason });
    }
  }
  return findings;
}
