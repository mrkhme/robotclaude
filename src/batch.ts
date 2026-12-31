import { posix } from "node:path";
import { cell } from "./cell";
import { plan } from "./plan";
import { dependencies, key, normalize, search } from "./search";
import { parse, type Candidate, type Source } from "./source";

type Call = { name: string; lines: number[] };
type Group = Call & { items: Candidate[]; reason?: string };

export function batch(
  sources: Source[],
  target: string,
  text: string,
  calls: Call[],
  choices: Map<string, string | null>,
) {
  const groups: Group[] = calls.map((call) => ({ ...call, items: [] }));
  const requested = new Map(groups.map((g) => [normalize(g.name), g]));
  const candidates = search(sources, target, text, "", true);
  for (const item of candidates.items) {
    const group = requested.get(item.normalized);
    if (group && plan(text, target, item)) group.items.push(item);
  }

  const selected = new Map<string, string>();
  const roots = new Map<string, Group[]>();
  for (const [name, group] of requested) {
    const { items } = group;
    if (!items.length) group.reason = "Geen veilige bron gevonden";
    const choice = choices.get(name);
    const item =
      choice === undefined && items.length === 1
        ? items[0]
        : items.find((i) => i.id === choice);
    if (!item) continue;
    const id = key(item.kind, item.path);
    selected.set(name, id);
    if (!roots.has(id)) roots.set(id, []);
    roots.get(id)!.push(group);
  }
  if (!roots.size) return { groups, edit: undefined };

  // Search has already rejected unresolved edges and cycles in these graphs.
  const index = new Map(sources.map((s) => [key(s.kind, s.path), s]));
  function closure(ids: Iterable<string>) {
    const result = new Set(ids);
    for (const id of result)
      for (const next of dependencies(index.get(id)!)) result.add(next);
    return result;
  }
  const visible = closure(dependencies({ ...parse(text), path: target }));
  const protectedNames = new Set<string>();
  for (const [line, row] of text.split(/\r?\n/).entries()) {
    if (!row.startsWith("  ")) continue;
    const call = cell(text, line);
    if (call) {
      const name = normalize(call.name);
      if (!requested.has(name)) protectedNames.add(name);
    }
  }

  // Check the entire source, not only the keyword that prompted its import.
  // A skipped or undecided call must not be resolved by a side effect.
  const direct = new Set(roots.keys());
  for (const [root, affected] of roots) {
    const scope = closure([root]);
    let conflict: string | undefined;
    for (const id of scope) {
      if (visible.has(id)) continue;
      const source = index.get(id)!;
      const namespace = normalize(
        source.kind === "Resource"
          ? posix.basename(source.path).replace(/\.resource$/i, "")
          : source.path,
      );
      for (const keyword of source.keywords) {
        if (keyword.private) continue;
        const name = normalize(keyword.name);
        const qualified = namespace + "." + name;
        if (
          protectedNames.has(name) ||
          protectedNames.has(qualified) ||
          requested.has(qualified) ||
          (requested.has(name) && selected.get(name) !== id)
        ) {
          conflict = keyword.name;
          break;
        }
      }
      if (conflict) break;
    }
    if (conflict) {
      direct.delete(root);
      for (const group of affected) group.reason = "Conflict met " + conflict;
    } else {
      for (const id of scope) if (id !== root) direct.delete(id);
    }
  }
  const [first, ...rest] = [...direct].map((id) => index.get(id)!);
  return { groups, edit: first && plan(text, target, first, ...rest) };
}
