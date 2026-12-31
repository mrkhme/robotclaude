"""Catalog of additional, statically importable definitions."""
import ast
from io import StringIO
import json
import posixpath
import re

from .standard import STANDARD
from .sources import CELLS, VARIABLE, Keyword, Source, normalize


RESOURCE_TYPES = (".resource", ".robot")


def resource_source(path, text, revision):
    from robot.api import get_resource_model
    from robot.parsing.model.blocks import InvalidSection

    source = parse(path, text, revision)
    try:
        model = get_resource_model(StringIO(text.removeprefix("\ufeff")))
        if any(isinstance(node, InvalidSection) or node.errors for node in ast.walk(model)):
            source.unsafe = "Ongeldige resource of suite"
    except (ValueError, RecursionError):
        source.unsafe = "Onleesbare resource"
    return source


def rows(text):
    pending = None
    for line, raw in enumerate(text.removeprefix("\ufeff").split("\n")):
        cells = CELLS.split(raw.strip())
        for i, cell in enumerate(cells):
            if cell.startswith("#"):
                del cells[i:]
                break
        if not cells or not cells[0]:
            continue
        if pending and cells[0] == "...":
            pending[2].extend(cells[1:])
        else:
            if pending:
                yield pending
            pending = line, raw[0].isspace(), cells
    if pending:
        yield pending


def private(tags):
    return any(tag.lower() == "robot:private" or VARIABLE.search(tag) for tag in tags)


def parse(path, text, revision=0):
    source = Source(path, revision=revision)
    source.repair_risk = bool(VARIABLE.search(text) or re.search(
        r"(?im)^(?:\*+\s*variables?\b|variables\s)|^\s+(?:run keyword|evaluate|import resource|import library)", text))
    aliases = {}
    section = ""
    current = None
    all_private = False
    for line, indented, cells in rows(text):
        first, *args = cells
        key = first.lower()
        if first.startswith("|"):
            source.unsafe = "Pipe-syntax"
        if not indented and first.startswith("*"):
            section = key.strip("*").strip()
            current = None
        elif section in ("setting", "settings"):
            if key == "keyword tags":
                all_private |= private(args)
            if key not in ("resource", "library"):
                continue
            target = args[0] if args else ""
            if not target or VARIABLE.search(target) or "\\" in target:
                source.unsafe = "Onbekend importpad voor " + first
            elif key == "resource":
                if len(args) != 1:
                    source.unsafe = "Ongeldige Resource-import"
                source.resources.append(target)
            else:
                has_alias = len(args) >= 2 and args[-2].lower() in ("as", "with name")
                alias = (args[-1] if has_alias else target).lower()
                if VARIABLE.search(alias) or aliases.get(alias, target) != target:
                    source.unsafe = "Onzekere libraryalias"
                aliases[alias] = target
                source.libraries.append(target)
        elif section in ("keyword", "keywords"):
            if not indented:
                current = None
                if args or VARIABLE.search(first) or "\\" in first:
                    continue
                current = Keyword(first, line)
                source.keywords.append(current)
            elif current and key == "[tags]" and private(args):
                current.private = True
    if all_private:
        for keyword in source.keywords:
            keyword.private = True
    return source


def key(kind, path):
    return kind + ":" + path.lower()


def dependencies(source):
    for path in source.resources:
        yield key("Resource", posixpath.normpath(posixpath.join(posixpath.dirname(source.path), path)))
    for name in source.libraries:
        yield key("Library", name)


class Catalog:
    def __init__(self, sources):
        self.index = {}
        self.public = []
        for source in sources:
            identity = key(source.kind, source.path)
            self.index[identity] = None if identity in self.index else source
            for keyword in source.keywords:
                name = normalize(keyword.name)
                if not keyword.private and name:
                    self.public.append((name, identity, keyword))

    def search(self, target, query="", prefix=False, requested=None, validated=None, references=()):
        current = key("Resource", target.path)
        term = normalize(query)
        visible = {normalize(name) for name in STANDARD['BuiltIn']}
        unavailable = set()
        checked = {}
        reasons = {}

        def reject(reason):
            reasons[reason] = None
            return False

        def valid(source, expose):
            if source.unsafe:
                return reject(source.path + ": " + source.unsafe)
            names = {normalize(k.name) for k in source.keywords}
            if len(names) != len(source.keywords):
                return reject("Dubbele definitie in " + source.path)
            if expose:
                visible.update(names)
            for path in source.resources:
                if re.match(r"^([\\/]|[a-z]:)", path, re.I) or VARIABLE.search(path):
                    return reject("Onzeker pad " + path)
            return True

        def visit(identity, expose, depth, parent=target):
            if identity == current:
                return reject("Terugpad naar " + target.path)
            if identity in checked:
                return checked[identity]
            source = self.index.get(identity)
            if not source:
                if identity in self.index:
                    return reject("Dubbele bron " + identity)
                # A missing local dependency has no definitions to expose.
                reasons[parent.path + ": Onbekende bron " + identity] = None
                if expose:
                    unavailable.add(identity)
                return identity != "Resource:.." and not identity.startswith(("Resource:../", "Resource:/"))
            checked[identity] = False
            if depth >= 512:
                return reject("Te diepe importketen in " + source.path)
            if not valid(source, expose):
                return reject("Cyclus of onzekere import in " + source.path)
            for dep in dependencies(source):
                if not visit(dep, expose, depth + 1, source):
                    return reject("Cyclus of onzekere import in " + source.path)
            checked[identity] = True
            return True

        items = []
        if valid(target, True) and all(visit(dep, True, 0) for dep in dependencies(target)):
            if validated is not None:
                validated.update(i for i in self.index if i != current and visit(i, False, 0))
            for name, identity, keyword in self.public:
                if identity == current:
                    continue
                if requested is not None:
                    if name not in requested:
                        continue
                elif not (name.startswith(term) if prefix else name == term):
                    continue
                if name in visible:
                    reject("Al zichtbaar: " + keyword.name)
                    continue
                if not visit(identity, False, 0):
                    continue
                source = self.index[identity]
                candidate = json.dumps([source.kind, source.path, keyword.line, name],
                                       ensure_ascii=False, separators=(",", ":"))
                items.append({"name": keyword.name, "normalized": name, "line": keyword.line,
                              "path": source.path, "kind": source.kind, "revision": source.revision, "id": candidate})
            for hit in references:
                module = hit["module"]
                name = normalize(hit["name"])
                if (name in visible or key("Library", module) in self.index
                        or key("Library", module) in unavailable):
                    continue
                items.append({"name": hit["name"], "normalized": name, "line": -1,
                              "path": module, "kind": "Library", "revision": 0,
                              "id": "reference:" + module + ":" + name, "reference": hit})
        items.sort(key=lambda i: (i["normalized"] != term, i["normalized"], i["kind"], i["path"], i["line"]))
        return items, list(reasons)
