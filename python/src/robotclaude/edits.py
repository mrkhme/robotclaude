"""Robot cell recognition and import insertion in VS Code UTF-16 units."""
import posixpath
import re

from .catalog import RESOURCE_TYPES, dependencies, key
from .sources import MODULE, VARIABLE, normalize


def utf16(text):
    return len(text.encode("utf-16-le", errors="surrogatepass")) // 2


def cells(text):
    """Return only calls from supported, untemplated bodies."""
    section = ""
    body = None
    result = {}
    for line, raw in enumerate(text.removeprefix("\ufeff").split("\n")):
        row = raw.removesuffix("\r")
        if "\ufeff" in row:
            return {}
        if not row.strip() or row.lstrip().startswith("#"):
            continue
        if row.lstrip().startswith("|"):
            return {}
        if row.startswith("*"):
            match = re.fullmatch(r"\*{3} *([^*]+?) *\*{3} *(?:#.*)?", row)
            section = match[1].lower() if match else ""
            body = None
        elif section in ("setting", "settings"):
            if re.match(r"\s*(?:test|task) template(?: {2,}|\t|$)", row, re.I):
                return {}
        elif section in ("test case", "test cases", "task", "tasks", "keyword", "keywords"):
            if not row[0].isspace():
                body = []
                continue
            if body is None:
                continue
            if row.lstrip().lower().startswith("[template]"):
                for index in body:
                    del result[index]
                body = None
                continue
            if "\t" in row or not re.match(r" {2,}\S", row):
                continue
            before = re.match(r" +(?:[$@&]\{[^{}]+\} ?= {2,})?", row)[0]
            name = row[len(before):].partition("  ")[0].rstrip()
            if (not name or name.startswith(("#", "[", "*", "...")) or VARIABLE.search(name)
                    or "\\" in name or "|" in name
                    or re.fullmatch("if|else if|else|end|for|while|break|continue|try|except|finally|return|var|group|:for", name, re.I)
                    or re.match(r"(given|when|then|and|but)( |$)", name, re.I)
                    or normalize(name).startswith(("runkeyword", "builtin.runkeyword"))):
                continue
            body.append(line)
            result[line] = {"name": name, "start": utf16(before), "end": utf16(before + name)}
    return result


def label(target, source):
    kind, path = source["kind"], source["path"].replace("\\", "/")
    existing = set(dependencies(target))
    if key(kind, path) in existing:
        return None
    if kind == "Library":
        return path if MODULE.fullmatch(path) else None
    if (not path.lower().endswith(RESOURCE_TYPES) or path.lower() == target.path.lower()
            or re.search(r'[:*?"<>|\x00-\x1f\x7f-\x9f]| {2}|[^\S ]', path) or VARIABLE.search(path)
            or any(not part or part.startswith((" ", "#")) or part.endswith((".", " ")) for part in path.split("/"))):
        return None
    folder = posixpath.dirname(target.path)
    relative = posixpath.relpath("/" + path, "/" + folder)
    if posixpath.normpath(posixpath.join(folder, relative)) == path:
        return relative


def insertion(text, target):
    if (target.unsafe or ":" in target.path or not target.path.lower().endswith((".robot", ".resource"))
            or any(part in ("", ".", "..") for part in target.path.split("/"))):
        return None
    eol = "\r\n" if "\r\n" in text else "\n"
    lines = text.removeprefix("\ufeff").split(eol)
    first = after = continuation = None
    settings = False
    separator = "    "
    for index, line in enumerate(lines):
        if "\r" in line or "\n" in line:
            return None
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if line.lstrip().startswith("*"):
            header = re.fullmatch(r"\*{3} *(settings?|variables?|test cases?|tasks?|keywords?|comments?) *\*{3}\s*(?:#.*)?", line, re.I)
            if not header:
                return None
            if first is None:
                first = index
            settings = header[1].lower() in ("setting", "settings")
            if settings:
                if after is not None:
                    return None
                after = index
            continuation = None
            continue
        if first is None:
            return None
        if not settings:
            continue
        if re.match(r"\.\.\.(?:\s|$)", line):
            if continuation is None:
                return None
            if continuation:
                after = index
            continue
        if line[0].isspace():
            return None
        statement = re.fullmatch(r"(library|resource|variables)([ \t]+)(\S.*)", line, re.I)
        continuation = statement is not None
        if statement:
            if statement[2] == " " or statement[3].startswith("#"):
                return None
            separator = statement[2] if "\t" not in statement[2] else "    "
            after = index
        elif re.match(r"(library|resource|variables)\b", line, re.I):
            return None
    if first is None:
        return None
    before = lines[:first if after is None else after + 1]
    offset = int(text.startswith("\ufeff")) + utf16(eol.join(before))
    if after is None and first:
        offset += len(eol)
    return offset, separator, eol, after is None


def plan(target, position, sources):
    if not position or not sources:
        return None
    offset, separator, eol, new = position
    labels = [label(target, source) for source in sources]
    if not all(labels):
        return None
    rows = eol.join(s["kind"] + separator + name for s, name in zip(sources, labels))
    insert = "*** Settings ***" + eol + rows + eol * 2 if new else eol + rows
    return {"offset": offset, "text": insert, "label": labels[0]}
