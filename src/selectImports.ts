import * as v from "vscode";
import type { Batch as Plan, Group } from "./contracts";
const label = (g: Group) => g.name + " · regel " + g.lines.join(", ");

export async function selectImports(
  plan: () => Promise<Plan | undefined>,
  choices: Map<string, string | null>,
  skipped: string[],
) {
  const initial = await plan();
  if (!initial) return;
  const conflicts = initial.groups.filter((g) => g.items.length > 1);
  if (
    !skipped.length &&
    !conflicts.length &&
    initial.groups.every((g) => !g.reason)
  )
    return initial;
  if (!conflicts.length && !initial.edit) return initial;
  let index = 0;
  while (true) {
    if (index < conflicts.length) {
      const group = conflicts[index];
      const name = group.normalized;
      const options = group.items.map((item) => ({
        label: item.kind + " · " + item.path,
        id: item.id,
        description: choices.get(name) === item.id ? "Eerdere keuze" : "",
      }));
      const answer = await v.window.showQuickPick(
        [
          ...options,
          { label: "Overslaan", id: null },
          ...(index ? [{ label: "Terug", id: "back" }] : []),
        ],
        {
          title: label(group),
          placeHolder: "Kies een bron of sla deze naam over",
        },
      );
      if (!answer) return;
      if (answer.id === "back") {
        index--;
        continue;
      }
      choices.set(name, answer.id);
      index++;
      continue;
    }

    const current = await plan();
    if (!current) return;
    const notes = [...skipped];
    const rows = [];
    for (const g of current.groups) {
      const name = g.normalized;
      const source =
        g.items.length === 1
          ? g.items[0]
          : g.items.find((i) => i.id === choices.get(name));
      if (g.reason || !source) {
        notes.push(label(g) + " · " + (g.reason ?? "Overgeslagen"));
        continue;
      }
      rows.push({
        label: label(g),
        description: source.kind + " · " + source.path,
        picked: choices.get(name) !== null,
        name,
        id: source.id,
      });
    }
    const picked = await v.window.showQuickPick(
      [
        ...rows,
        ...(conflicts.length
          ? [{ label: "Bronkeuzes herzien", name: "", id: "", picked: false }]
          : []),
        ...(notes.length
          ? [
              {
                label: "Overgeslagen · alleen ter informatie",
                kind: v.QuickPickItemKind.Separator,
              },
              ...notes.map((label) => ({ label, alwaysShow: true })),
            ]
          : []),
      ],
      {
        canPickMany: true,
        title: "Fix All Missing Imports",
        placeHolder:
          "Spatie om te kiezen · Enter om toe te passen · Esc om te annuleren",
      },
    );
    if (!picked) return;
    const selected = new Set(
      picked.map((p) => ("name" in p ? p.name : undefined)),
    );
    for (const row of rows) {
      if (selected.has(row.name)) choices.set(row.name, row.id);
      else if (row.picked) choices.set(row.name, null);
    }
    if (selected.has("")) {
      index = 0;
      continue;
    }
    const result = await plan();
    if (!result) return;
    if (result.groups.some((g) => g.reason && selected.has(g.normalized)))
      continue;
    return result;
  }
}
