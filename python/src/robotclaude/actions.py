"""Shared proposals for the CLI and editor. Only the caller applies edits."""
from collections import deque
import posixpath

from .catalog import dependencies, key, parse
from .edits import cells, insertion, plan
from .sources import normalize


def actions(catalog, path, text, req, external=None, project=None):
    method = req["method"]
    target = parse(path, text)
    if method == "catalog":
        items, reasons = catalog.search(target, prefix=True)
        return {"items": items, "reasons": reasons}
    calls = cells(text)
    if method == "repair":
        from .repair import repair
        return repair(catalog, target, text, calls, req)
    if method == "batch":
        return combined(catalog, target, text, calls, req, project)
    position = insertion(text, target)
    if method not in ("fix", "completion", "trial"):
        raise ValueError("Onbekende methode")
    call = calls.get(req["line"])
    if not call or (method == "completion" and call["end"] != req["character"]):
        return {"items": [], "reasons": []}
    query = "" if method == "trial" else call["name"]
    refs = external(query) if external and method == "completion" else ()
    items, reasons = catalog.search(target, query, method != "fix", references=refs)
    safe = [dict(item, edit=edit) for item in items if (edit := plan(target, position, [item]))]
    return {"items": safe, "call": call, "reasons": reasons}


def missing_calls(calls, ranges):
    requested = {}
    skipped = []
    for line, start, end_line, end in sorted(ranges):
        call = calls.get(line)
        if not call or end_line != line or start != call["start"] or end != call["end"]:
            skipped.append("Niet ondersteund · regel " + str(line + 1))
            continue
        name = normalize(call["name"])
        group = requested.setdefault(name, {"name": call["name"], "normalized": name, "lines": [], "items": []})
        if group["lines"][-1:] != [line + 1]:
            group["lines"].append(line + 1)
    return requested, skipped


def closure(catalog, ids):
    queue = deque(ids)
    scope = {}
    while queue:
        identity = queue.popleft()
        if identity not in scope and catalog.index.get(identity):
            scope[identity] = None
            queue.extend(dependencies(catalog.index[identity]))
    return scope


def coverage(groups, names):
    covered = groups.keys() & names
    details = [g["name"] + " (regel " + ", ".join(map(str, g["lines"])) + ")"
               for n, g in groups.items() if n in covered]
    return covered, f"{len(covered)}/{len(groups)} · " + ", ".join(details)


def batch(catalog, target, position, calls, ranges, choices):
    requested, skipped = missing_calls(calls, ranges)
    result = {"groups": list(requested.values()), "skipped": skipped}
    candidates, _ = catalog.search(target, requested=requested)
    scores = {}
    providers = {}
    for item in candidates:
        providers.setdefault(key(item["kind"], item["path"]), set()).add(item["normalized"])
    for item in candidates:
        if plan(target, position, [item]):
            identity = key(item["kind"], item["path"])
            if identity not in scores:
                scope = closure(catalog, [identity])
                names = {name for source in scope for name in providers.get(source, ())}
                scores[identity] = coverage(requested, names)[1]
            item["detail"] = scores[identity]
            requested[item["normalized"]]["items"].append(item)

    selected = {}
    roots = {}
    for name, group in requested.items():
        items = group["items"]
        if not items:
            group["reason"] = "Geen passende definitie in de catalogus"
        elif name not in choices and len(items) == 1:
            selected[name] = key(items[0]["kind"], items[0]["path"])
        else:
            for item in items:
                if item["id"] == choices.get(name):
                    selected[name] = key(item["kind"], item["path"])
                    break
        if name in selected:
            roots.setdefault(selected[name], []).append(group)
    if not roots:
        return result

    visible = closure(catalog, dependencies(target))
    protected = {normalize(c["name"]) for c in calls.values()} - requested.keys()

    def conflict(root, scope):
        for identity in scope:
            if identity in visible:
                continue
            source = catalog.index[identity]
            namespace = source.path
            if source.kind == "Resource":
                namespace = posixpath.splitext(posixpath.basename(namespace))[0]
            for keyword in source.keywords:
                if keyword.private:
                    continue
                name = normalize(keyword.name)
                qualified = normalize(namespace) + "." + name
                if (name in protected or qualified in protected or qualified in requested
                        or (name in requested and selected.get(name) != identity)):
                    other = catalog.index.get(selected.get(name))
                    paths = [catalog.index[root].path]
                    if other and other.path not in paths:
                        paths.append(other.path)
                    return keyword.name + " · " + " en ".join(paths)

    direct = dict(roots)
    for root, affected in roots.items():
        scope = closure(catalog, [root])
        name = conflict(root, scope)
        if name:
            direct.pop(root, None)
            for group in affected:
                group["reason"] = "Conflict met " + name
                group["conflict"] = True
        else:
            for identity in scope:
                if identity != root:
                    direct.pop(identity, None)
    sources = [catalog.index[identity] for identity in direct]
    edit = plan(target, position, [{"kind": s.kind, "path": s.path} for s in sources])
    if edit:
        result["edit"] = edit
    return result


def replacement(text, edit):
    data = text.encode("utf-16-le")
    start = edit["offset"] * 2
    end = start + edit.get("length", 0) * 2
    return (data[:start] + edit["text"].encode("utf-16-le") + data[end:]).decode("utf-16-le")


def combined(catalog, target, text, calls, req, project):
    from .edits import utf16
    from .repair import mask_dynamic, repair_batch
    from .usage import review

    variant = req.get("variant", "missing")
    if variant not in ("missing", "broken", "unused", "all"):
        raise ValueError("Onbekende herstelopdracht")
    result = dict(groups=[], skipped=[], rows=[], options=[], reasons=[], pending=[])
    _, invalid = missing_calls(calls, req["ranges"])
    if invalid:
        result["skipped"] = invalid
        return result
    after = text
    if req.get("broken") or (variant != "unused" and (target.resources or target.libraries)):
        result.update(repair_batch(catalog, target, text, calls, req, project))
        after = result.pop("after")
        result["pending"] = [str(row["line"]) for row in result["rows"]
                             if str(row["line"]) not in req.get("selected", {})]
        if result["reasons"] or result["pending"]:
            return result
    if variant in ("missing", "all"):
        # Diagnostics still address the original document. Only Settings have changed.
        masked = mask_dynamic(after)
        temporary = parse(target.path, masked)
        choices = req.get("choices", {})
        additions = batch(catalog, temporary, insertion(masked, temporary), calls, req["ranges"], choices)
        result.update(additions)
        result["pending"] = [g["normalized"] for g in result["groups"]
                             if len(g["items"]) > 1 and g["normalized"] not in choices]
        # Only RobotCode can confirm a missing call. An unreported catalog match
        # cannot authorize a fix or an unrelated deletion in the same proposal.
        reported = {g["normalized"] for g in result["groups"]}
        unreported = {normalize(c["name"]) for c in calls.values()} - reported
        if unreported and catalog.search(temporary, requested=unreported)[0]:
            result["reasons"].append("Actuele RobotCode KeywordNotFound ontbreekt. Gebruik --diagnostics.")
            result.pop("edit", None)
            return result
        if "edit" in additions:
            after = replacement(after, additions["edit"])
    if variant in ("unused", "all") and project and not project.errors:
        files = {p: t for p, (t, _) in project.files.items() if p.lower().endswith((".robot", ".resource"))}
        files[target.path] = after
        items = review(files, project.libs, "", lambda *_: None, target=target.path)
        unused = {i["line"] for i in items if i["file"] == target.path and not i.get("reason")
                  and not i.get("continued") and i["text"] not in result.get("protected", [])}
        if unused:
            after = "\n".join(row for n, row in enumerate(after.split("\n")) if n not in unused)
            result["unused"] = sorted(unused)
    # Keep the original insertion when it alone describes the complete change.
    if after == text:
        result.pop("edit", None)
    elif "edit" not in result or replacement(text, result["edit"]) != after:
        start = 0
        while start < min(len(text), len(after)) and text[start] == after[start]:
            start += 1
        end, stop = len(text), len(after)
        while min(end, stop) > start and text[end-1] == after[stop-1]:
            end -= 1
            stop -= 1
        result["edit"] = dict(offset=utf16(text[:start]), length=utf16(text[start:end]),
                              text=after[start:stop], label=result.get("label", "Imports"))
    return result
