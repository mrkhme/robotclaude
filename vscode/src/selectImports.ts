import * as v from "vscode";
import type { Batch as Plan, Group } from "./contracts";
const label = (g: Group) => g.name + " · regel " + g.lines.join(", ");

export async function selectImports(
  plan: () => Promise<Plan | undefined>,
  choices: Map<string, string | null>,
) {
  const initial = await plan();
  if (!initial) return;
  const conflicts = initial.groups.filter((g) => g.items.length > 1);
  if (!conflicts.length) return initial;
  let index = 0;
  while (index < conflicts.length) {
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
  }
  return plan();
}
