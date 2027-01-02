"""Safe Mermaid export for both the CLI and the VS Code client."""
from collections import defaultdict
from hashlib import sha256
from pathlib import PurePosixPath


def folders(graph):
    """Merge *visible* parallel imports, never inferring cycles from folder edges."""
    ids, nodes = {}, {}
    internal = defaultdict(set)
    for node in graph["nodes"]:
        path = node["id"]
        if node["kind"] == "library":
            ids[path] = path
            nodes[path] = node
            continue
        folder = str(PurePosixPath(path).parent)
        key = ids[path] = "folder:" + folder
        nodes.setdefault(key, {"id": key, "kind": "folder", "label": folder})
        if node.get("reach"):
            internal[key].add("bereik onzeker" if node["reach"] == "unknown" else "onbereikbare bron")

    groups = defaultdict(list)
    for edge in graph["edges"]:
        source, target = ids[edge["from"]], ids[edge["to"]]
        if source != target:
            groups[source, target].append(edge)
        else:
            if edge["cycle"]:
                internal[source].add("interne cyclus")
            if edge.get("usage"):
                internal[source].add("interne import zonder gebruik" if edge["usage"] == "no_usage_found"
                                     else "intern gebruik onzeker")
    for key, warnings in internal.items():
        nodes[key]["warnings"] = sorted(warnings)

    edges = []
    for (source, target), imports in groups.items():
        edge = {"from": source, "to": target, "cycle": any(i["cycle"] for i in imports)}
        unused = sum(i.get("usage") == "no_usage_found" for i in imports)
        if unused == len(imports):
            edge["usage"] = "no_usage_found"
        elif unused:
            edge["detail"] = f"{unused} van {len(imports)} zonder gebruik"
        if any(i.get("usage") == "unknown" for i in imports):
            edge["usage"] = "unknown"
        edges.append(edge)
    return dict(graph, nodes=list(nodes.values()), edges=edges)


def _label(value):
    # Keep links, HTML, Mermaid syntax and directives out of project labels.
    return "".join(c if c.isalnum() or c in " ._/-+()" else f"＃{ord(c):x} " for c in value)


def _id(path):
    return "n" + sha256(path.encode()).hexdigest()[:16]


def _nodes(nodes, grouped):
    # Sort by directory components so adjacent nodes share their enclosing frames.
    rows = []
    for node in nodes:
        name, parents = node["label"], ()
        if node["kind"] in ("suite", "resource", "init"):
            path = PurePosixPath(name).with_suffix("")
            if grouped:
                parents, name = path.parent.parts, path.name
            else:
                name = str(path)
        rows.append((parents, name, node["id"], node))

    opened = ()
    for parents, name, key, node in sorted(rows):
        while opened and parents[:len(opened)] != opened:
            yield "end"
            opened = opened[:-1]
        for part in parents[len(opened):]:
            opened += (part,)
            yield f'subgraph g{_id("/".join(opened))}["{_label(part)}"]'
        kind = node["kind"]
        label = " · ".join([_label(name), *node.get("warnings", [])])
        if kind in ("suite", "init"):
            shape = f'[["{label}"]]'
        elif kind == "library":
            shape = f'("{label}")'
        else:
            shape = f'["{label}"]'
        yield f"{_id(key)}{shape}:::{kind}"
        if node.get("reach") == "unknown":
            yield f"style {_id(key)} stroke-dasharray:2 2"
        elif node.get("reach") == "unreachable":
            yield f"style {_id(key)} stroke-dasharray:4 3"
    for _ in opened:
        yield "end"


def markdown(graph, req=None):
    req = req or {}
    lines = [
        "flowchart LR",
        "  classDef suite,init fill:#dbeafe,stroke:#2563eb,color:#172554",
        "  classDef resource fill:#dcfce7,stroke:#15803d,color:#052e16",
        "  classDef library fill:#f3e8ff,stroke:#9333ea,color:#3b0764",
        "  classDef folder fill:#f1f5f9,stroke:#64748b,color:#0f172a",
    ]
    lines.extend("  " + line for line in _nodes(graph["nodes"], req.get("groupByFolder", True)))
    for i, edge in enumerate(graph["edges"]):
        unused = edge.get("usage") == "no_usage_found"
        cycle = edge["cycle"]
        detail = [_label(name) for name in edge.get("keywords", [])]
        if cycle:
            detail.append("cyclus")
        if unused:
            detail.append("geen gebruik")
        elif edge.get("usage"):
            detail.append(("onzeker " + _label(edge.get("reason", ""))).rstrip())
        if edge.get("detail"):
            detail.append(_label(edge["detail"]))
        arrow = "-.->" if unused and not cycle else "-->"
        label = f'|"{" · ".join(detail)}"|' if detail else ""
        lines.append(f'  {_id(edge["from"])} {arrow}{label} {_id(edge["to"])}')
        if cycle or unused:
            color = "#e54848" if cycle else "#e98916"
            lines.append(f"  linkStyle {i} stroke:{color},stroke-width:3px")

    mmd = req.get("format") == "mmd"
    body = "\n".join(lines) + "\n"
    if not mmd:
        body = "```mermaid\n" + body + "```\n"
    marker = f'RobotClaude {graph["identity"]} {sha256(body.encode()).hexdigest()}'
    return (f"%% {marker}\n" if mmd else f"<!-- {marker} -->\n") + body
