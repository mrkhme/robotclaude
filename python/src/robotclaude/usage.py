"""Conservative usage checks over every import scope a source belongs to."""
from collections import Counter
from dataclasses import dataclass, field
import posixpath
import re

from .sources import CELLS, VARIABLE, normalize

KEEP = "# robotclaude.unusedImports.autoRemove: off"


@dataclass
class Edge:
    line: int
    text: str
    source: str
    identity: str
    exempt: bool = False
    continued: bool = False


@dataclass
class Unit:
    imports: list[Edge] = field(default_factory=list)
    names: set[str] = field(default_factory=set)
    calls: set[str] = field(default_factory=set)
    reason: str = ""
    hidden: bool = False


def inspect(file, text):
    unit = Unit()
    section = ""
    settings = False
    pending = None
    lines = text.removeprefix("\ufeff").split("\n")
    for line, raw in enumerate(lines):
        raw = raw.removesuffix("\r")
        row = raw.strip()
        if not row or row.startswith("#"):
            continue
        if row.startswith("*"):
            pending = None
            section = normalize(row.strip("*")).removesuffix("s")
            if (section not in ("setting", "keyword", "testcase", "task", "comment")
                    or (section == "setting" and settings) or raw[0].isspace()):
                unit.hidden = True
                unit.reason = "Onbekende of dubbele sectie of variabelen"
            settings |= section == "setting"
            continue
        if section == "comment":
            continue
        cells = [s.strip() for s in CELLS.split(row)]
        key = normalize(cells[0])
        if key == "..." and pending:
            pending.continued = True
        pending = None
        if not section or row.startswith("|") or key == "..." or re.search(r"[\\\ufffd\x00-\x1f\x7f-\x9f]|[^\S \t]", row):
            unit.reason = "Niet-ondersteunde syntax of vervolgregel"
        if section == "setting" and key in ("resource", "library"):
            inline = len(cells) >= 3 and cells[-1] == KEEP
            if inline:
                cells.pop()
            target = cells[1] if len(cells) > 1 else ""
            resource = key == "resource"
            source = (posixpath.normpath(posixpath.join(posixpath.dirname(file), target))
                      if resource else "lib:" + target)
            unsafe = not target or VARIABLE.search(target) or re.search(r"^[/#]|[:\\\x00-\x1f]", target)
            if (len(cells) != 2 or unsafe or cells[0].lower() != key or raw[0].isspace()
                    or any(edge.source == source for edge in unit.imports)):
                unit.reason = "Onzeker pad, argument, alias, commentaar of dubbele import"
            identity = key.title() + " " + ("?" if unsafe else target)
            exempt = inline or (line > 0 and lines[line-1].strip() == KEEP)
            pending = Edge(line, raw, source, identity, exempt)
            unit.imports.append(pending)
            continue
        if section == "keyword" and not raw[0].isspace():
            if len(cells) != 1 or VARIABLE.search(row):
                unit.reason = "Onbekende keyworddefinitie"
            unit.names.add(key)
            continue
        if (section == "setting" and key == "variable") or key == "variables" or "template" in key:
            unit.reason = "Variabelen of template"
        index = 0
        while index < len(cells) and re.fullmatch(r"[$@&]\{[^{}]+\}\s*=?", cells[index]):
            index += 1
        call = normalize(cells[index]) if index < len(cells) else ""
        if (re.search(r"runkeyword|repeatkeyword|waituntilkeywordsucceeds|importresource|importlibrary|importvariables|evaluate|callmethod", normalize(row))
                or VARIABLE.search(call) or (index and not call)
                or call in ("if", "else", "elseif", "var", "for", "while", "try", "except", "group")
                or (key.endswith(("setup", "teardown", "[setup]", "[teardown]"))
                    and len(cells) > 1 and VARIABLE.search(cells[1]))):
            unit.reason = "Dynamische aanroep of niet-ondersteunde instructie"
        # Retain possible argument and setup matches, BDD and qualified names.
        for cell in cells:
            name = normalize(cell)
            unit.calls.add(name)
            unit.calls.add(re.sub(r"^(given|when|then|and|but)", "", name))
            while "." in name:
                name = name.split(".", 1)[1]
                unit.calls.add(name)
    if re.search(r"importresource|^\s*\||^\s*language:|^\s*\.\.\.", normalize(text), re.M):
        unit.hidden = True
    return unit


def review(files, libs, incomplete, error, *, units=None, target=None, proof=None, immediate=False):
    if units is None:
        units = {file: inspect(file, text) for file, text in files.items()}
    from .edits import cells

    # A case mismatch on Windows can still name an existing file.
    known = {path.casefold() for path in files}
    hidden = ""
    ambiguous = set()
    for file, unit in units.items():
        aliases = {e.source.casefold() for e in unit.imports
                   if e.source not in files and e.source.casefold() in known}
        ambiguous.update(aliases)
        if unit.hidden or aliases or any(e.identity == "Resource ?" for e in unit.imports):
            hidden = hidden or "Mogelijke onbekende gebruiker in " + file
        if unit.reason and not unit.imports:
            error("unsupported", file, unit.reason)
    for lib in libs:
        units["lib:" + lib.path] = Unit(names={normalize(k.name) for k in lib.keywords})

    cache = {}
    stack = set()

    def closure(file):
        if file in cache:
            return cache[file]
        scope = {file}
        if file not in units:
            return scope
        if file in stack or len(stack) >= 128:
            units[file].reason = "Cyclus of te diepe importketen"
            return scope
        stack.add(file)
        for edge in units[file].imports:
            scope.update(closure(edge.source))
        stack.remove(file)
        cache[file] = scope
        return scope

    # A sibling resource may consume a transitive keyword of this source.
    contexts = {}
    for root in files:
        scope = closure(root)
        for file in scope:
            if file in files and units[file].imports:
                contexts.setdefault(file, set()).update(scope)
    for file in sorted(contexts):
        reason = incomplete or (hidden if file.lower().endswith(".resource") or file.casefold() in ambiguous else "")
        if posixpath.basename(file).lower() == "__init__.robot":
            reason = "Suite-initialisatie"
        calls = set()
        for source in sorted(contexts[file]):
            if source not in units:
                # Never echo unresolved absolute paths or library parameters.
                reason = reason or "Onbekende bron in importketen"
            else:
                other = units[source]
                if other.reason:
                    reason = reason or source + " · " + other.reason
                calls.update(other.calls)
        if proof is not None and file == target and not reason:
            evidence(file, files[file], units, closure, proof, immediate)
        # A known call still needs its import when another branch is broken.
        # Use actual call cells, never arguments or a test name, as positive evidence.
        direct = set()
        if reason:
            from .standard import STANDARD
            count = Counter(units[file].names)
            count.update(normalize(name) for name in STANDARD["BuiltIn"])
            for edge in units[file].imports:
                for dep in closure(edge.source):
                    if dep in units:
                        count.update(units[dep].names)
            direct = {name for c in cells(files[file]).values()
                      if count[name := normalize(c["name"])] == 1}
        for edge in units[file].imports:
            if direct and any(dep in units and units[dep].names & direct for dep in closure(edge.source)):
                continue
            if edge.exempt:
                if reason:
                    error("incomplete", file, "Onvolledige analyse van de importketen")
                continue
            if reason or not any(dep in units and units[dep].names & calls for dep in closure(edge.source)):
                item = {"file": file, "line": edge.line, "text": edge.text, "import": edge.identity}
                if reason:
                    item["reason"] = reason
                    if edge.continued:
                        item["continued"] = True
                yield item


def evidence(file, text, units, closure, proof, immediate):
    """Only complete, unambiguous, direct calls can trigger automatic removal."""
    import ast
    from io import StringIO
    from robot.api.parsing import Error, KeywordCall, TestCase, get_model, get_resource_model
    from .standard import STANDARD

    parser = get_resource_model if file.lower().endswith(".resource") else get_model
    try:
        model = parser(StringIO(text.removeprefix("\ufeff")))
        calls = set()
        for node in ast.walk(model):
            # Removing the sole call leaves a named, empty test. Its children
            # are still checked for parse errors and incomplete calls.
            if immediate and isinstance(node, TestCase) and node.errors == ("Test cannot be empty.",):
                continue
            if node.errors or isinstance(node, Error):
                return
            if isinstance(node, KeywordCall):
                calls.add(normalize(node.keyword or ""))
    except (ValueError, RecursionError):
        return
    imports = units[file].imports
    namespaces = []
    counts = Counter(units[file].names)
    for edge in imports:
        names = Counter()
        for source in closure(edge.source):
            names.update(units[source].names)
        counts.update(names)
        namespaces.append(names)
    builtins = {normalize(name) for name in STANDARD["BuiltIn"]}
    if any(counts[name] != 1 for name in calls - builtins) or calls & builtins & counts.keys():
        return
    proof["ready"] = True
    proof["used"] = [edge.text for edge, names in zip(imports, namespaces)
                     if not edge.exempt and calls & names.keys()]
