"""Evaluate broken Resource cells against a temporary import scope."""
from collections import Counter
import posixpath
import re

from .actions import batch, closure, coverage, missing_calls
from .catalog import RESOURCE_TYPES, dependencies, key, parse
from .edits import insertion, label, utf16
from .sources import CELLS, VARIABLE, normalize
from .usage import inspect, review

ROW = re.compile(r"(Resource(?: {2,}|\t+))(\S+(?: [^\s#]\S*)*)((?: {2,}|\t+)#.*|\s*)", re.I)


def mask_dynamic(text):
    """Ignore dynamic import paths while preserving offsets into the real buffer."""
    if not VARIABLE.search(text):
        return text
    lines = text.split("\n")
    settings = False
    for index, row in enumerate(lines):
        if row.removeprefix("\ufeff").startswith("*"):
            settings = bool(re.fullmatch(r"\ufeff?\*{3} *settings? *\*{3}\s*(?:#.*)?", row, re.I))
        elif settings:
            fields = CELLS.split(row)
            if len(fields) > 1 and fields[0].lower() in ("resource", "library") and VARIABLE.search(fields[1]):
                lines[index] = "#" + " " * (utf16(row.removesuffix("\r")) - 1) + ("\r" if row.endswith("\r") else "")
    return "\n".join(lines)


def absent(project, path):
    if not project._allowed(path) or any(p.casefold() == path.casefold() for p in project.buffers):
        return False
    try:
        project._local(path)
    except FileNotFoundError:
        return True
    except (OSError, ValueError):
        pass
    return False


def missing_libraries(project, target, text):
    """Require verified package absence, pinned names and a complete usage proof."""
    from .references import offline_sources

    imports = {"lib:" + name for name in target.libraries}
    missing = list(offline_sources(imports, project.environment, project.libs, project.root))
    if not missing:
        return set()
    names = {"Library " + source.path for source in missing}
    files = {p: t for p, (t, _) in project.files.items() if p.lower().endswith((".robot", ".resource"))}
    files[target.path] = text
    proof = {}
    items = review(files, [*project.libs, *missing], "", lambda *_: None,
                   target=target.path, proof=proof, immediate=True)
    removable = {i["line"] for i in items if i["file"] == target.path and i["import"] in names
                 and not i.get("reason") and not i.get("continued")}
    return removable if proof.get("ready") else set()


def moved_path(catalog, target, calls, position, old):
    """Repair a moved file even before RobotCode refreshes its diagnostics."""
    filename = posixpath.basename(old).lower()
    matches = [s for s in catalog.index.values()
               if s and s.kind == "Resource" and posixpath.basename(s.path).lower() == filename]
    if len(matches) != 1:
        return
    source = matches[0]
    path = label(target, {"path": source.path, "kind": source.kind})
    if not path:
        return
    # Reuse the batch conflict check for all other calls, including indirect imports.
    names = {normalize(k.name) for k in source.keywords if not k.private}
    if not any(normalize(c["name"]) in names for c in calls.values()):
        return
    # Calls supplied through the moved resource must travel with it.
    for identity in closure(catalog, dependencies(source)):
        names.update(normalize(k.name) for k in catalog.index[identity].keywords if not k.private)
    ranges = [[line, c["start"], line, c["end"]] for line, c in calls.items() if normalize(c["name"]) in names]
    proposal = batch(catalog, target, position, calls, ranges, {})
    if proposal.get("edit", {}).get("label") == path:
        return path


def repair(catalog, target, text, calls, req):
    result = {"rows": [], "options": [], "reasons": []}

    def stop(reason):
        result["reasons"].append(reason)
        return result

    groups, skipped = missing_calls(calls, req["ranges"])
    if not groups or skipped or not insertion(text, target):
        return stop("Geen betrouwbare ontbrekende aanroepen of Settings")
    if target.repair_risk:
        return stop("Onzeker variabelengebruik of dynamische aanroep")
    eol = "\r\n" if "\r\n" in text else "\n"
    lines = text.split(eol)
    broken = {}
    for line, start, end_line, end in req["broken"]:
        match = ROW.fullmatch(lines[line]) if 0 <= line < len(lines) else None
        if (not match or line != end_line or start != utf16(match[1]) or end != start + utf16(match[2])
                or match[2] not in target.resources or line in broken):
            return stop("Geen actuele padcel")
        old = posixpath.normpath(posixpath.join(posixpath.dirname(target.path), match[2]))
        if key("Resource", old) in catalog.index or old.startswith(("/", "../")) or ":" in old or old == "..":
            return stop("Bron bestaat al of valt buiten de projectmap")
        broken[line] = match
        result["rows"].append({"line": line, "old": match[2]})
    if not broken:
        return stop("Geen ontbrekend pad")
    base = parse(target.path, mask_dynamic(eol.join("" if i in broken else row for i, row in enumerate(lines))))
    validated = set()
    items, _ = catalog.search(base, requested=groups, validated=validated)
    if not items:
        return stop("Geen passende definitie in de catalogus")
    wanted = set(groups)
    protected = {normalize(c["name"]) for c in calls.values()} - wanted

    def scope(roots):
        seen = set()
        names = Counter()
        todo = list(roots)
        while todo:
            identity = todo.pop()
            if identity in seen:
                continue
            source = catalog.index.get(identity)
            if identity not in catalog.index:
                continue
            if (not source or source.unsafe or source.repair_risk or
                    identity == key("Resource", target.path)):
                return None
            seen.add(identity)
            names.update(normalize(k.name) for k in source.keywords if not k.private)
            todo.extend(dependencies(source))
        return seen, names

    existing = scope(dependencies(base))
    if existing is None:
        return stop("Onzekere bestaande import")
    visible, used = existing
    used.update(normalize(k.name) for k in base.keywords)
    choices = {}
    for identity, source in catalog.index.items():
        if identity not in validated or identity in visible:
            continue
        path = label(base, {"path": source.path, "kind": source.kind})
        if not path:
            continue
        candidate = scope([identity])
        if not candidate:
            continue
        ids, names = candidate
        covered, detail = coverage(groups, names)
        if not covered:
            continue
        # Let the regular catalog validate every link, including indirect providers.
        if not covered.issubset({i["normalized"] for i in items if key(i["kind"], i["path"]) in ids}):
            continue
        if names.keys() & (used.keys() | protected) or max(names.values()) > 1:
            continue
        option = {"id": identity, "path": path, "kind": source.kind,
                  "detail": detail, "count": len(covered)}
        choices[identity] = (option, ids, names)
        result["options"].append(option)
    result["options"].sort(key=lambda o: (-o["count"], o["path"]))
    if not choices:
        return stop("Controleer cycli, variabelen en naamconflicten")
    selected = req.get("selected", {})
    changed = False
    for line, match in broken.items():
        selection = selected.get(str(line), [])
        if not selection:
            continue
        rows = []
        if any(identity not in choices for identity in selection):
            return stop("Keuze verlopen")
        for identity in sorted(selection, key=lambda i: choices[i][0]["kind"] == "Library"):
            option, ids, names = choices[identity]
            if names.keys() & used.keys() or ids & visible:
                return stop("Dubbele zichtbaarheid in de gekozen combinatie")
            used.update(names)
            visible.update(ids)
            if not rows and option["kind"] != "Resource":
                return stop("Kies eerst een vervangende resource")
            rows.append((match[1] if option["kind"] == "Resource" else "Library    ") +
                        option["path"] + (match[3] if not rows else ""))
        lines[line] = eol.join(rows)
        changed = True
    if changed:
        result["after"] = eol.join(lines)
    return result


def repair_batch(catalog, target, text, calls, req, project):
    result = dict(rows=[], options=[], reasons=[], removed=[], protected=[], after=text)
    masked = mask_dynamic(text)
    target = parse(target.path, masked)
    position = insertion(masked, target)
    if not position:
        return result
    eol = position[2]
    lines = text.split(eol)
    usage = inspect(target.path, text)
    edges = {edge.line: edge for edge in usage.imports}
    diagnosed = {}
    for span in req.get("broken", []):
        line, start, end_line, end = span
        edge = edges.get(line)
        if edge and edge.identity == "Resource ?":
            continue
        match = edge and ROW.fullmatch(edge.text)
        if (not match or line != end_line or line in diagnosed or key("Resource", edge.source) in catalog.index
                or start != utf16(match[1]) or end != start + utf16(match[2])):
            result["reasons"].append("Geen actuele padcel")
            return result
        diagnosed[line] = span
    if req.get("variant") == "unused":
        return result

    missing = {}
    for line, edge in edges.items():
        match = ROW.fullmatch(edge.text)
        if not match or edge.continued or edge.exempt or match[2] not in target.resources:
            continue
        path = edge.source
        if (key("Resource", path) in catalog.index or not path.lower().endswith(RESOURCE_TYPES)
                or path.startswith(("/", "../")) or ":" in path or "\\" in path
                or posixpath.normpath(match[2]) != match[2]
                or (project and not absent(project, path))):
            continue
        replacement = moved_path(catalog, target, calls, position, match[2])
        if replacement:
            lines[line] = match[1] + replacement + match[3]
            result["label"] = replacement
            target = parse(target.path, mask_dynamic(eol.join(lines)))
        else:
            missing[line] = match[2]

    selected = req.get("selected", {})
    broken = [span for n, span in diagnosed.items() if n in missing]
    after = eol.join(lines)
    if broken:
        proposal = repair(catalog, target, after, calls, dict(req, broken=broken))
        if any(o["kind"] == "Resource" for o in proposal["options"]):
            result.update(proposal)
            if result["reasons"]:
                return result
            after = proposal.get("after", after)
            for row in proposal["rows"]:
                line = row["line"]
                missing.pop(line)
                if not selected.get(str(line)):
                    result["protected"].append(lines[line])
    if selected.keys() - {str(row["line"]) for row in result["rows"]}:
        result["reasons"].append("Keuze verlopen")
        return result

    if project and not project.errors and req.get("variant") in ("broken", "all"):
        # A same-name file or an unselected provider might still be the intended
        # replacement. Rejection by the catalog is not permission to delete.
        # Keep removed line numbers in the original document, including when
        # a selected replacement expanded one old import into multiple rows.
        numbers = [i for i in range(len(lines)) for _ in (selected.get(str(i)) or [None])]
        rows = list(zip(numbers, after.split(eol), strict=True))
        if missing:
            scope = closure(catalog, dependencies(parse(target.path, mask_dynamic(after))))
            possible = any(name in usage.calls and identity.startswith("Resource:") and identity not in scope
                           and identity != key("Resource", target.path) for name, identity, _ in catalog.public)
            if not possible:
                filenames = {posixpath.basename(i.removeprefix("Resource:"))
                             for i in catalog.index if i.startswith("Resource:")}
                for line, old in missing.items():
                    if posixpath.basename(old).lower() not in filenames:
                        result["removed"].append(line)
            if result["removed"]:
                rows = [(line, row) for line, row in rows if line not in result["removed"]]
        if target.libraries:
            removed = missing_libraries(project, target, eol.join(row for _, row in rows))
            result["removed"].extend(rows[i][0] for i in sorted(removed))
            rows = [pair for line, pair in enumerate(rows) if line not in removed]
        after = eol.join(row for _, row in rows)
    result["after"] = after
    return result
