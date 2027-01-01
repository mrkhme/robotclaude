"""Evaluate broken Resource cells against a temporary import scope."""
from collections import Counter
import posixpath
import re

from .actions import batch, closure, missing_calls
from .catalog import dependencies, key, parse
from .edits import insertion, label, utf16
from .sources import normalize

ROW = re.compile(r"(Resource(?: {2,}|\t+))(\S+(?: [^\s#]\S*)*)((?: {2,}|\t+)#.*|\s*)", re.I)


def moved_resource(catalog, target, text, calls, position):
    """Repair a moved file even before RobotCode refreshes its diagnostics."""
    missing = [path for path, identity in zip(target.resources, dependencies(target))
               if identity not in catalog.index and not identity.startswith(("Resource:../", "Resource:/"))]
    if len(missing) != 1 or not calls:
        return
    old = missing[0]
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
    if proposal.get("edit", {}).get("label") != path:
        return
    offset = 0
    settings = False
    for line in text.splitlines(keepends=True):
        row = line.rstrip("\r\n")
        if not offset:
            row = row.removeprefix("\ufeff")
        if row.startswith("*"):
            settings = bool(re.fullmatch(r"\*{3} *settings? *\*{3}\s*(?:#.*)?", row, re.I))
        match = settings and ROW.fullmatch(row)
        if match and match[2] == old:
            return {"offset": offset + utf16(match[1]), "length": utf16(old), "text": path, "label": path}
        offset += utf16(line)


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
    base = parse(target.path, eol.join("" if i in broken else row for i, row in enumerate(lines)))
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
        covered = wanted.intersection(names)
        if not covered:
            continue
        # Let the regular catalog validate every link, including indirect providers.
        if not covered.issubset({i["normalized"] for i in items if key(i["kind"], i["path"]) in ids}):
            continue
        if names.keys() & (used.keys() | protected) or max(names.values()) > 1:
            continue
        details = [groups[n]["name"] + " (regel " + ", ".join(map(str, groups[n]["lines"])) + ")"
                   for n in groups if n in covered]
        option = {"id": identity, "path": path, "kind": source.kind,
                  "detail": f"{len(covered)}/{len(groups)} · " + ", ".join(details), "count": len(covered)}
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
