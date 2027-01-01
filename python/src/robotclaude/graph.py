"""Direct Settings imports over a single Project snapshot."""
from collections import defaultdict, deque
from pathlib import PurePosixPath

from .sources import CELLS, MODULE
from .usage import inspect, review


def _reachable(starts, routes, depth=-1):
    seen = set(starts)
    pending = deque((path, 0) for path in seen)
    while pending:
        path, distance = pending.popleft()
        if distance == depth:
            continue
        for target in routes[path]:
            if target not in seen:
                seen.add(target)
                pending.append((target, distance + 1))
    return seen


def _selection(req, nodes, files):
    if "starts" not in req and "direction" not in req:
        return set(files)
    starts = req.get("starts")
    if req.get("direction") != "dependencies" or not isinstance(starts, list) or not starts:
        raise ValueError("Selecteer een voorwaartse afhankelijkheid")
    selected = set()
    for path in starts:
        if isinstance(path, str) and path in nodes:
            selected.add(path)
            continue
        if path == ".":
            selected.update(files)
            continue
        if isinstance(path, str) and path and all(part not in ("", ".", "..") for part in path.rstrip("/").split("/")):
            children = {f for f in files if f.startswith(path.rstrip("/") + "/")}
            if children:
                selected.update(children)
                continue
        raise ValueError("Selecteer opnieuw een bestaande bron in één projectmap")
    return selected


def _options(req):
    depth = req.get("depth", -1)
    limit = req.get("maxKeywordsPerEdge", 5)
    if (type(depth) is not int or depth not in range(-1, 4)
            or type(limit) is not int or limit < 1
            or req.get("level", "files") not in ("files", "folders", "keywords")
            or req.get("format", "markdown") not in ("markdown", "mmd", "json")
            or type(req.get("groupByFolder", True)) is not bool):
        raise ValueError("Ongeldige graafopties, kies diepte -1 tot 3 en een positieve keywordlimiet")
    for key in ("excludeLibraries", "excludeResources"):
        values = req.get(key, [])
        if not isinstance(values, list) or not all(isinstance(v, str) and v for v in values):
            raise ValueError("Ongeldig uitsluitingsfilter")
    return depth, limit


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
    depth, limit = _options(req)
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

    visible = _reachable(_selection(req, nodes, files), forward, depth)
    excluded = {"lib:" + name for name in req.get("excludeLibraries", [])}
    patterns = req.get("excludeResources", [])
    for path in visible:
        if nodes[path]["kind"] == "resource" and any(PurePosixPath(path).full_match(p) for p in patterns):
            excluded.add(path)
    visible -= excluded
    if req.get("level") == "keywords":
        from .graph_keywords import annotate

        annotate(files, libs, units, edges, limit)
    result = {"nodes": [n for path, n in nodes.items() if path in visible],
              "edges": [e for e in edges if e["from"] in visible and e["to"] in visible],
              "suites": len(suites & visible)}
    if req.get("level") == "folders":
        from .diagram import folders

        return folders(result)
    return result
