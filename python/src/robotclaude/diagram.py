"""Safe Mermaid export for both the CLI and the VS Code client."""
from hashlib import sha256


def _label(value):
    # Keep links, HTML, Mermaid syntax and directives out of project labels.
    return "".join(c if c.isalnum() or c in " ._/-" else f"＃{ord(c):x} " for c in value)


def markdown(graph):
    ids = {node["id"]: f"n{i}" for i, node in enumerate(graph["nodes"])}
    lines = ["```mermaid", "flowchart LR"]
    for node in graph["nodes"]:
        key = ids[node["id"]]
        lines.append(f'  {key}["{node["kind"]} · {_label(node["label"])}"]')
        if node.get("reach") == "unknown":
            lines.append(f"  style {key} stroke-dasharray:2 2")
        elif node.get("reach") == "unreachable":
            lines.append(f"  style {key} fill:#555,color:#fff,stroke-dasharray:4 3")

    for i, edge in enumerate(graph["edges"]):
        unused = edge.get("usage") == "no_usage_found"
        cycle = edge["cycle"]
        detail = [str(edge["line"] + 1)]
        if cycle:
            detail.append("cyclus")
        if unused:
            detail.append("geen gebruik")
        elif edge.get("usage"):
            detail.append("onzeker " + _label(edge.get("reason", "")))
        if edge["detail"]:
            detail.append(_label(edge["detail"]))
        arrow = "-.->" if unused and not cycle else "-->"
        lines.append(f'  {ids[edge["from"]]} {arrow}|"{" · ".join(detail)}"| {ids[edge["to"]]}')
        if cycle or unused:
            color = "#e54848" if cycle else "#e98916"
            lines.append(f"  linkStyle {i} stroke:{color},stroke-width:3px")
    lines.append("```")
    body = "\n".join(lines) + "\n"
    return f"<!-- RobotClaude {sha256(body.encode()).hexdigest()} -->\n{body}"
