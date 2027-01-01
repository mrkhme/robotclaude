"""Count static call sites on direct imports without executing project code."""
import ast
from collections import Counter, defaultdict
from io import StringIO
from pathlib import PurePosixPath

from robot.api import parsing as rf

from .sources import VARIABLE, normalize
from .standard import STANDARD


def _parse(path, text):
    parser = rf.get_resource_model if path.lower().endswith(".resource") else rf.get_model
    definitions, calls, aliases = [], Counter(), {}
    sites = (rf.KeywordCall, rf.Setup, rf.Teardown, rf.TestSetup, rf.TestTeardown, rf.SuiteSetup, rf.SuiteTeardown)
    try:
        for node in ast.walk(parser(StringIO(text.removeprefix("\ufeff")))):
            if node.errors:
                continue
            if isinstance(node, rf.KeywordName):
                definitions.append(node.name)
            elif isinstance(node, rf.LibraryImport) and node.alias:
                aliases[node.lineno - 1] = node.alias
            elif isinstance(node, sites):
                name = node.keyword if isinstance(node, rf.KeywordCall) else node.name
                if name and not VARIABLE.search(name):
                    calls[normalize(name)] += 1
    except (ValueError, RecursionError):
        return [], Counter(), {}
    return definitions, calls, aliases


def annotate(files, libs, units, edges, limit):
    """Resolve before filtering so hidden competitors still prevent attribution."""
    names = {"lib:" + lib.path: [kw.name for kw in lib.keywords] for lib in libs}
    calls, aliases = {}, {}
    for path, text in files.items():
        names[path], calls[path], aliases[path] = _parse(path, text)

    by_line = {(e["from"], e["line"]): e for e in edges}
    # Each import may be visible to many suites. Index its spellings just once.
    known = defaultdict(list)
    missing = defaultdict(set)
    indexes = {}
    for owner in files:
        for item in units[owner].imports:
            target = item.source
            key = owner, item.line
            prefix = target[4:] if target.startswith("lib:") else PurePosixPath(target).stem
            prefix = normalize(aliases[owner].get(item.line, prefix)) + "."
            if target not in names or key not in by_line:
                missing[owner].add(prefix)
                continue
            if (target, prefix) not in indexes:
                index = defaultdict(list)
                for name in names[target]:
                    plain = normalize(name)
                    index[plain].append(name)
                    index[prefix + plain].append(name)
                indexes[target, prefix] = index
            known[owner].append((target, key, indexes[target, prefix]))

    builtins = {normalize(k) for k in STANDARD["BuiltIn"]}
    for path, sites in calls.items():
        if not sites or not units[path].imports:
            continue
        candidates = defaultdict(list)
        direct = {item.source for item in units[path].imports}
        unknown = set()
        seen = set()
        pending = [path]
        while pending:
            owner = pending.pop()
            if owner in seen:
                continue
            seen.add(owner)
            unknown.update(missing[owner])
            for target, key, index in known[owner]:
                if target in files:
                    # A second path to the same direct resource adds no new source.
                    if owner != path and target in direct:
                        continue
                    pending.append(target)
                for name in sites.keys() & index.keys():
                    candidates[name].extend((key, label) for label in index[name])

        counts = defaultdict(Counter)
        for call, hits in candidates.items():
            if len(hits) != 1 or call in builtins or call in units[path].names:
                continue
            (owner, line), name = hits[0]
            if owner != path:
                continue
            if unknown and (call == normalize(name) or any(call.startswith(p) for p in unknown)):
                continue
            counts[line][name] += sites[call]
        for line, tally in counts.items():
            ordered = sorted(tally, key=lambda name: (-tally[name], name.casefold()))
            labels = [f"{name} ({tally[name]})" if tally[name] > 1 else name for name in ordered[:limit]]
            if len(ordered) > limit:
                labels.append(f"+ {len(ordered) - limit} andere keywords")
            by_line[path, line]["keywords"] = labels
