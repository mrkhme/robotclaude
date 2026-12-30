type Keyword = { name: string; line: number; private?: boolean };
export type Parsed = {
  keywords: Keyword[];
  resources: string[];
  libraries: string[];
  unsafe?: string;
};
export type Source = Parsed & {
  path: string;
  kind: "Resource" | "Library";
  revision: number;
};
export type Candidate = Pick<Source, "path" | "kind" | "revision"> & {
  name: string;
  line: number;
  id: string;
  normalized: string;
};

const variable = /[$@&%]\{/;

// Robot separates cells with two spaces. Join continuation cells before
// checking tags and import identities so that an alias never becomes a module.
function* rows(text: string) {
  let row: { line: number; indented: boolean; cells: string[] } | undefined;
  for (const [line, raw] of text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .entries()) {
    const cells = raw.trim().split(/ {2,}|\t+/);
    const comment = cells.findIndex((cell) => cell.startsWith("#"));
    if (comment !== -1) cells.length = comment;
    if (!cells[0]) continue;
    if (row && cells[0] === "...") row.cells.push(...cells.slice(1));
    else {
      if (row) yield row;
      row = { line, indented: /^\s/.test(raw), cells };
    }
  }
  if (row) yield row;
}

export function parse(text: string): Parsed {
  const result: Parsed = { keywords: [], resources: [], libraries: [] };
  const aliases = new Map<string, string>();
  let section = "";
  let current: Keyword | undefined;
  let allPrivate = false;
  for (const { line, indented, cells } of rows(text)) {
    const [first, ...args] = cells;
    const key = first.toLowerCase();
    if (first.startsWith("|")) result.unsafe = "Pipe-syntax";
    if (!indented && first.startsWith("*")) {
      section = key.replace(/^\*+|\*+$/g, "").trim();
      current = undefined;
      continue;
    }
    if (section === "settings" || section === "setting") {
      if (key === "keyword tags") allPrivate ||= privateTags(args);
      if (key !== "resource" && key !== "library") continue;
      const target = args[0];
      if (!target || variable.test(target) || target.includes("\\")) {
        result.unsafe = `Onbekend importpad voor ${first}`;
      } else if (key === "resource") {
        if (args.length !== 1) result.unsafe = "Ongeldige Resource-import";
        result.resources.push(target);
      } else {
        const hasAlias = /^(as|with name)$/i.test(args.at(-2) ?? "");
        const alias = (hasAlias ? args.at(-1)! : target).toLowerCase();
        if (
          variable.test(alias) ||
          (aliases.has(alias) && aliases.get(alias) !== target)
        )
          result.unsafe = "Onzekere libraryalias";
        aliases.set(alias, target);
        result.libraries.push(target);
      }
    } else if (section === "keywords" || section === "keyword") {
      if (!indented) {
        current = undefined;
        if (args.length || variable.test(first) || first.includes("\\"))
          continue;
        current = { name: first, line };
        result.keywords.push(current);
      } else if (current && key === "[tags]" && privateTags(args)) {
        current.private = true;
      }
    }
  }
  if (allPrivate) for (const keyword of result.keywords) keyword.private = true;
  return result;
}

function privateTags(tags: string[]) {
  return tags.some(
    (tag) => tag.toLowerCase() === "robot:private" || variable.test(tag),
  );
}
