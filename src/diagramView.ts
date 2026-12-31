// Isolated webview. Project strings are only ever inserted as text.
declare function acquireVsCodeApi(): { postMessage(data: unknown): void };
declare const mermaid: {
  initialize(options: object): void;
  render(id: string, text: string): Promise<{ svg: string }>;
};
import type { diagram } from "./diagram";
const vscode = acquireVsCodeApi();
const el = (id: string) => document.getElementById(id)!;
const output = el("output"),
  viewport = el("viewport"),
  filter = el("filter") as HTMLInputElement;
let scale = 1,
  sequence = 0;
const post = (action: string, index?: number) =>
  vscode.postMessage({ action, index, sequence });
function button(parent: HTMLElement, text: string, run: () => void) {
  const item = document.createElement("button");
  item.textContent = text;
  item.onclick = run;
  parent.append(item);
}
function zoom(factor: number) {
  scale = Math.min(5, Math.max(0.2, factor));
  output.style.transform = "scale(" + scale + ")";
}
const controls = el("controls");
button(controls, "Inzoomen", () => zoom(scale * 1.25));
button(controls, "Uitzoomen", () => zoom(scale / 1.25));
button(controls, "Herstel", () => {
  filter.value = "";
  zoom(1);
  viewport.scrollTo(0, 0);
  post("reset");
});
button(controls, "Ververs", () => post("refresh"));
button(controls, "Markdown opslaan", () => post("export"));
filter.onchange = () =>
  vscode.postMessage({ action: "filter", sequence, text: filter.value });
viewport.onpointerdown = (e) => {
  if (!(e.target as Element).closest("g.node"))
    viewport.setPointerCapture(e.pointerId);
};
viewport.onpointermove = (e) => {
  if (viewport.hasPointerCapture(e.pointerId))
    viewport.scrollBy(-e.movementX, -e.movementY);
};
mermaid.initialize({
  startOnLoad: false,
  securityLevel: "strict",
  htmlLabels: false,
  flowchart: { useMaxWidth: false, htmlLabels: false },
  suppressErrorRendering: true,
});
window.onmessage = async ({
  data,
}: {
  data: ReturnType<typeof diagram> & {
    groups: string[];
    sequence: number;
    stale?: boolean;
  };
}) => {
  const current = (sequence = data.sequence);
  output.replaceChildren();
  el("paths").replaceChildren();
  el("groups").replaceChildren();
  el("source").textContent = "";
  if (data.stale) {
    el("notes").textContent = "Bronnen gewijzigd. Kies Ververs.";
    return;
  }
  el("notes").textContent = data.notes.join("\n");
  el("source").textContent = data.source;
  data.groups.forEach((name, i) =>
    button(el("groups"), name, () => post("group", i)),
  );
  data.nodes.forEach((n, i) =>
    button(el("paths"), "Markeer " + n.label, () => post("mark", i)),
  );
  data.edges.forEach((e, i) =>
    button(
      el("paths"),
      "Open " + e.from + " · " + (e.line + 1) + " → " + e.to,
      () => post("open", i),
    ),
  );
  if (!data.nodes.length) {
    output.textContent = "Geen zichtbare bronnen.";
    return;
  }
  const start = performance.now();
  try {
    const { svg } = await mermaid.render("graph" + sequence, data.source);
    if (current !== sequence) return;
    output.innerHTML = svg;
    output.querySelectorAll("g.node").forEach((node) => {
      const id = /^flowchart-n(\d+)-/.exec(node.id);
      if (id) node.addEventListener("click", () => post("mark", Number(id[1])));
    });
    post("rendered", Math.round(performance.now() - start));
    el("timing").textContent =
      "Gerenderd in " + Math.round(performance.now() - start) + " ms";
  } catch {
    if (current === sequence) {
      output.textContent = "Renderen mislukt. Zie Mermaid-bron.";
      el("raw").setAttribute("open", "");
    }
  }
};
post("ready");
