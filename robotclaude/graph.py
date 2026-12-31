"""Direct Settings imports over a single Project snapshot."""
from collections import defaultdict
from pathlib import PurePosixPath

from .sources import CELLS, MODULE
from .usage import inspect, review


def _reachable(starts, routes):
    seen = set(starts)
    pending = list(seen)
    while pending:
        for target in routes[pending.pop()]:
            if target not in seen:
                seen.add(target)
                pending.append(target)
    return seen


def _components(nodes, forward, backward):
    """Kosaraju with explicit stacks, including chains beyond the recursion limit."""
    finished = []
    seen = set()
    for root in nodes:
        if root in seen:
            continue
        seen.add(root)
        stack = [(root, iter(forward[root]))]
        while stack:
            node, children = stack[-1]
            child = next(children, None)
            if child is None:
                finished.append(node)
                stack.pop()
            elif child not in seen:
                seen.add(child)
                stack.append((child, iter(forward[child])))

    component = {}
    for root in reversed(finished):
        if root in component:
            continue
        component[root] = root
        pending = [root]
        while pending:
            for parent in backward[pending.pop()]:
                if parent not in component:
                    component[parent] = root
                    pending.append(parent)
    return component


def _kind(path):
    if path.lower().endswith(".resource"):
        return "resource"
    if PurePosixPath(path).name.lower() == "__init__.robot":
        return "init"
    return "suite"


def _detail(cells):
    # Constructor values may include credentials and machine-specific paths.
    args = []
    for cell in cells:
        if cell.startswith("#"):
            break
        args.append(cell)
    alias = ""
    if len(args) >= 2 and args[-2].upper() in ("AS", "WITH NAME"):
        alias = "alias " + (args[-1] if MODULE.fullmatch(args[-1]) else "?")
        args = args[:-2]
    return " · ".join(filter(None, (f"{len(args)} argument(en)" if args else "", alias)))


def graph(files, libs, errors, req):
    incomplete = errors[0]["message"] if errors else ""
    nodes = {path: {"id": path, "label": path, "kind": _kind(path)} for path in sorted(files)}
    edges = []
    forward = defaultdict(list)
    backward = defaultdict(list)

    def warn(path, message):
        errors.append({"code": "graph", "path": path, "message": message})

    units = {path: inspect(path, files[path]) for path in nodes}
    for path, unit in units.items():
        if nodes[path]["kind"] == "init":
            warn(path, "Bereik van suite-initialisatie onbekend")
        if unit.hidden:
            warn(path, "Mogelijk verborgen imports door niet-ondersteunde syntax")
        for item in unit.imports:
            cells = [s.strip() for s in CELLS.split(item.text.strip())]
            target = item.source
            library = target.startswith("lib:")
            valid = (MODULE.fullmatch(target[4:]) if library else
                     target in files and nodes[target]["kind"] == "resource"
                     and (len(cells) == 2 or cells[2].startswith("#")))
            if (not valid or item.identity.endswith(" ?") or item.text[0].isspace()
                    or cells[0].lower() not in ("library", "resource")):
                warn(path, f"Regel {item.line + 1} · importdoel ontbreekt of is niet statisch te bepalen")
                continue
            if library:
                nodes[target] = {"id": target, "kind": "library", "label": target[4:]}
            forward[path].append(target)
            backward[target].append(path)
            edges.append({"from": path, "to": target, "line": item.line, "detail": _detail(cells[2:])})

    component = _components(nodes, forward, backward)
    for edge in edges:
        edge["cycle"] = component[edge["from"]] == component[edge["to"]]

    suites = {path for path, node in nodes.items() if node["kind"] == "suite"}
    reached = _reachable(suites, forward)
    for path, node in nodes.items():
        if node["kind"] == "resource" and path not in reached:
            node["reach"] = "unknown" if errors else "unreachable"

    if req.get("usage") is True:
        by_line = {(e["from"], e["line"]): e for e in edges}

        def report(code, path, message):
            errors.append({"code": code, "path": path, "message": message})

        for finding in review(files, libs, incomplete, report, units=units):
            edge = by_line.get((finding["file"], finding["line"]))
            if edge is not None:
                edge["usage"] = "unknown" if "reason" in finding else "no_usage_found"
                if "reason" in finding:
                    edge["reason"] = finding["reason"]

    if "starts" in req or "direction" in req:
        starts = req.get("starts")
        direction = req.get("direction")
        if (not isinstance(starts, list) or not starts or direction not in ("impact", "dependencies")
                or any(not isinstance(path, str) or path not in nodes for path in starts)):
            raise ValueError("Selecteer opnieuw een bestaande bron in één projectmap")
        visible = _reachable(starts, backward if direction == "impact" else forward)
        nodes = {path: node for path, node in nodes.items() if path in visible}
        edges = [edge for edge in edges if edge["from"] in visible and edge["to"] in visible]

    return {"nodes": list(nodes.values()), "edges": edges, "suites": len(suites & nodes.keys())}
