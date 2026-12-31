import { posix } from "node:path";
import { parse, type Source, type Candidate } from "./source";

export function normalize(name: string) {
  return name.replace(/[ _]/g, "").toLowerCase();
}

export function key(kind: Source["kind"], path: string) {
  return kind + ":" + path.toLowerCase();
}

export function* dependencies(
  source: Pick<Source, "path" | "resources" | "libraries">,
) {
  for (const path of source.resources) {
    const relative = posix.join(
      posix.dirname(source.path),
      path.replaceAll("\\", "/"),
    );
    yield key("Resource", relative);
  }
  for (const library of source.libraries) yield key("Library", library);
}

export function search(
  sources: Source[],
  target: string,
  text: string,
  query: string,
  prefix: boolean,
) {
  const items: Candidate[] = [];
  const reasons = new Set<string>();
  const index = new Map<string, Source | undefined>();
  const current = key("Resource", target);
  const visible = new Set<string>();
  const term = normalize(query);
  for (const source of sources) {
    const id = key(source.kind, source.path);
    index.set(id, index.has(id) ? undefined : source);
  }

  // Visit the active document first. Only its dependencies contribute visible names.
  const checked = new Map<Source, boolean>();
  let depth = 0;
  function reject(reason: string) {
    reasons.add(reason);
    return false;
  }
  function visit(id: string, visibleHere: boolean): boolean {
    if (id === current) return reject("Terugpad naar " + target);
    const source = index.get(id);
    if (!source)
      return reject((index.has(id) ? "Dubbele bron " : "Onbekende bron ") + id);
    const known = checked.get(source);
    if (known !== undefined) return known;
    // A back edge during this visit means the import graph is cyclic.
    checked.set(source, false);
    if (depth >= 512) return reject("Te diepe importketen in " + source.path);
    depth++;
    const safe = walk(source, visibleHere);
    depth--;
    if (!safe) return reject("Cyclus of onzekere import in " + source.path);
    checked.set(source, true);
    return true;
  }

  function walk(
    source: ReturnType<typeof parse> & { path: string },
    visibleHere: boolean,
  ): boolean {
    if (source.unsafe) return reject(source.path + ": " + source.unsafe);
    const names = new Set<string>();
    for (const keyword of source.keywords) {
      const name = normalize(keyword.name);
      if (names.has(name)) return reject("Dubbele definitie in " + source.path);
      names.add(name);
      if (visibleHere) visible.add(name);
    }
    for (const path of source.resources) {
      if (/^([\\/]|[a-z]:)|[$@%&]\{/i.test(path))
        return reject("Onzeker pad " + path);
    }
    for (const dependency of dependencies(source))
      if (!visit(dependency, visibleHere)) return false;
    return true;
  }

  if (!walk({ ...parse(text), path: target }, true))
    return { items, reasons: [...reasons] };
  for (const source of sources) {
    const { kind, path, revision } = source;
    const id = key(kind, path);
    if (id === current) continue;
    for (const keyword of source.keywords) {
      const { name, line } = keyword;
      const normalized = normalize(name);
      if (
        keyword.private ||
        !normalized ||
        !(prefix ? normalized.startsWith(term) : normalized === term)
      )
        continue;
      if (visible.has(normalized)) {
        reasons.add("Al zichtbaar: " + name);
        continue;
      }
      if (!visit(id, false)) break;
      items.push({
        kind,
        path,
        name,
        line,
        revision,
        normalized,
        id: JSON.stringify([kind, path, line, normalized]),
      });
    }
  }
  items.sort(
    (a, b) =>
      Number(b.normalized === term) - Number(a.normalized === term) ||
      a.normalized.localeCompare(b.normalized) ||
      a.kind.localeCompare(b.kind) ||
      a.path.localeCompare(b.path) ||
      a.line - b.line,
  );
  return { items, reasons: [...reasons] };
}
