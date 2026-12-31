import type { Graph } from "./contracts";

export type Snapshot = Graph & { errors: { path: string; message: string }[] };
export const legend =
  "Pijl van importeur naar bron. Rood betekent cyclus. Grijs met stippelrand betekent onbereikbaar vanaf bekende suites. Oranje stippelpijl betekent geen gebruik gevonden. Initialisatie en externe suites kunnen relevant blijven. Library-installaties zijn niet geverifieerd. Filters veranderen de analyse niet.";
// Keep Mermaid syntax, HTML, links and directives outside untrusted labels.
function label(value: string) {
  return value.replace(
    /[^\p{L}\p{N} ._/-]/gu,
    (c) => "＃" + c.codePointAt(0)!.toString(16) + " ",
  );
}
export function diagram(
  graph: Snapshot,
  hidden: Set<string> = new Set(),
  marked: Set<string> = new Set(),
) {
  const nodes = graph.nodes.filter((n) => !hidden.has(n.id));
  const ids = new Map(nodes.map((n, i) => [n.id, "n" + i]));
  const edges = graph.edges.filter((e) => ids.has(e.from) && ids.has(e.to));
  const lines = ["flowchart LR"];
  for (const n of nodes) {
    const id = ids.get(n.id);
    const reach =
      n.reach === "unknown"
        ? " · bereik onzeker"
        : n.reach
          ? " · onbereikbaar"
          : "";
    lines.push(
      "  " + id + '["' + n.kind + " · " + label(n.label) + reach + '"]',
    );
    if (n.reach === "unreachable")
      lines.push(
        "  style " + id + " fill:#555,color:#fff,stroke-dasharray:4 3",
      );
    if (marked.size)
      lines.push(
        "  style " +
          id +
          (marked.has(n.id)
            ? " stroke:#1683ce,stroke-width:4px"
            : " opacity:0.45"),
      );
  }
  edges.forEach((e, i) => {
    const unused = e.usage === "no_usage_found";
    const detail = [
      String(e.line + 1),
      e.cycle ? "cyclus" : "",
      unused
        ? "geen gebruik"
        : e.usage
          ? "onzeker " + label(e.reason || "")
          : "",
      label(e.detail),
    ]
      .filter(Boolean)
      .join(" · ");
    lines.push(
      "  " +
        ids.get(e.from) +
        (unused && !e.cycle ? " -.->" : " -->") +
        '|"' +
        detail +
        '"| ' +
        ids.get(e.to),
    );
    if (e.cycle || unused || marked.size)
      lines.push(
        "  linkStyle " +
          i +
          " " +
          (e.cycle ? "stroke:#e54848," : unused ? "stroke:#e98916," : "") +
          (marked.size && (!marked.has(e.from) || !marked.has(e.to))
            ? "opacity:0.35"
            : "stroke-width:3px"),
      );
  });
  const source = lines.join("\n");
  const notes = [
    "Bekende suites: " + graph.suites,
    legend,
    ...graph.errors.map(
      (e) => "Beperking · " + label(e.path) + " " + label(e.message),
    ),
  ];
  const markdown =
    [
      "# Suiteafhankelijkheden",
      ...notes,
      "\x60\x60\x60mermaid\n" + source + "\n\x60\x60\x60",
    ].join("\n\n") + "\n";
  return { source, markdown, notes, nodes, edges };
}
