import type { Source } from "./source";

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function keywords(doc: unknown, module: string): Source["keywords"] {
  if (
    !object(doc) ||
    doc.specversion !== 4 ||
    doc.type !== "LIBRARY" ||
    (doc.name !== module && doc.name !== module.split(".").at(-1)) ||
    !Array.isArray(doc.inits) ||
    !Array.isArray(doc.keywords)
  )
    throw Error(
      "Verwacht Libdoc 4 met passende librarynaam, inits en keywords",
    );
  for (const init of doc.inits)
    if (
      !object(init) ||
      !Array.isArray(init.args) ||
      init.args.some((arg) => !object(arg) || arg.required !== false)
    )
      throw Error("Verplichte of onbekende constructorargumenten");
  const result: Source["keywords"] = [];
  for (const kw of doc.keywords) {
    if (
      !object(kw) ||
      typeof kw.name !== "string" ||
      !kw.name.trim() ||
      !Array.isArray(kw.tags) ||
      !kw.tags.every((tag) => typeof tag === "string") ||
      ("private" in kw && typeof kw.private !== "boolean")
    )
      throw Error("Ongeldige keywordvelden");
    if (
      kw.private ||
      kw.tags.some((tag) => tag.toLowerCase() === "robot:private") ||
      kw.name.trim() !== kw.name ||
      /[\p{Cc}\p{Zl}\p{Zp}\\|]| {2}|[$@&%]\{|^#/u.test(kw.name)
    )
      continue;
    result.push({
      name: kw.name,
      line:
        typeof kw.lineno === "number" &&
        Number.isSafeInteger(kw.lineno) &&
        kw.lineno > 0
          ? kw.lineno - 1
          : -1,
    });
  }
  return result;
}

export async function libraries(
  config: unknown,
  read: (path: string) => Promise<string>,
  revision: number,
): Promise<{ sources: Source[]; reasons: string[] }> {
  const sources: Source[] = [],
    reasons: string[] = [];
  if (!Array.isArray(config))
    return { sources, reasons: ["robotclaude.libraries moet een lijst zijn"] };
  const modules = new Map<string, number>();
  for (const entry of config) {
    if (object(entry) && typeof entry.name === "string") {
      const id = entry.name.toLowerCase();
      modules.set(id, (modules.get(id) ?? 0) + 1);
    }
  }
  for (const [i, entry] of config.entries()) {
    if (
      !object(entry) ||
      typeof entry.name !== "string" ||
      !/^[a-z_]\w*(?:\.[a-z_]\w*)*$/i.test(entry.name)
    ) {
      reasons.push(
        `robotclaude.libraries[${i}] heeft een ongeldige modulenaam`,
      );
      continue;
    }
    const { name, libdoc } = entry;
    if (modules.get(name.toLowerCase()) !== 1) {
      reasons.push(name + ": dubbele configuratie");
      continue;
    }
    if (
      typeof libdoc !== "string" ||
      !/\.json$/i.test(libdoc) ||
      /[:*?"<>|\p{Cc}]/u.test(libdoc) ||
      libdoc.split(/[\\/]/).some((part) => !part || /[. ]$/.test(part))
    ) {
      reasons.push(
        name + ": verwacht een relatief JSON-pad binnen de workspace",
      );
      continue;
    }
    let text;
    try {
      text = await read(libdoc.replaceAll("\\", "/"));
    } catch {
      reasons.push(name + ": onleesbaar of buiten de workspace " + libdoc);
      continue;
    }
    try {
      sources.push({
        kind: "Library",
        path: name,
        revision,
        keywords: keywords(JSON.parse(text), name),
        libraries: [],
        resources: [],
      });
    } catch (err) {
      reasons.push(
        name +
          ": " +
          libdoc +
          " — " +
          (err instanceof SyntaxError ? "ongeldige JSON" : String(err)),
      );
    }
  }
  return { sources, reasons };
}
