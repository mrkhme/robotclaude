"""Lossless, local .robot <-> .robot.md conversion. No suite execution."""
import json
import re
import string
import tomllib
from pathlib import Path

from .sources import CELLS

DEFAULTS = {
    "generateTitle": True, "generateSectionHeadings": True,
    "generateTestHeadings": True, "generateKeywordHeadings": True,
    "generateTableOfContents": False, "hideSettings": True,
    "hideVariables": False, "hideKeywords": False, "hideTags": False,
    "hideSetupTeardown": False, "hideTechnicalHeaders": True,
    "hideDocumentation": False,
}
MARK = "robotclaude:1"
SECTIONS = {
    "setting": "Settings", "variable": "Variables", "test case": "Test Cases",
    "task": "Tasks", "keyword": "Keywords", "comment": "Comments",
}
DETAILS = {
    "documentation": "hideDocumentation", "tags": "hideTags",
    "setup": "hideSetupTeardown", "teardown": "hideSetupTeardown",
}


def settings(root: Path, options: dict) -> dict:
    config = root / "pyproject.toml"
    if config.is_symlink() or config.is_junction():
        raise ValueError("Geen gekoppelde pyproject.toml")
    try:
        project = tomllib.loads(config.read_text("utf-8-sig")).get(
            "tool", {}).get("robotclaude", {}).get("markdown", {})
    except FileNotFoundError:
        project = {}
    except (ValueError, AttributeError, OSError, RecursionError) as error:
        raise ValueError("Ongeldige pyproject.toml") from error
    for source in (project, options):
        if not isinstance(source, dict):
            raise ValueError("markdown moet een tabel zijn")
        for key, value in source.items():
            if key not in DEFAULTS or type(value) is not bool:
                raise ValueError(f"Ongeldige Markdown-optie {key}")
    return DEFAULTS | project | options


def _check(ok, line, reason="Beschadigde herstelmarkering"):
    if not ok:
        raise ValueError(f"Regel {line}: {reason}")


def _groups(lines, opts):
    """Never split a continuation from the logical line it belongs to."""
    section = ""
    hidden = False
    groups = []
    for i, line in enumerate(lines, 1):
        key = CELLS.split(line.strip(), 1)[0]
        if not key or key.startswith("#"):
            if not groups:
                groups.append(("", False, []))
            groups[-1][2].append(line)
            continue
        if key == "...":
            _check(groups and section, i, "Losse vervolgregel")
            groups[-1][2].append(line)
            continue
        _check(not key.startswith("|"), i, "Pipe-syntax wordt niet ondersteund")
        heading = ""
        if line.startswith("*"):
            section = SECTIONS.get(key.strip("* ").lower().removesuffix("s"))
            _check(section, i, "Onbekende sectie")
            hidden = opts.get("hide" + section, False)
            if not hidden and opts["generateSectionHeadings"]:
                heading = "## " + section
            hide = hidden or opts["hideTechnicalHeaders"]
        else:
            hide = hidden
            if section == "Settings":
                detail = re.sub(r"^(suite|test|task|keyword|force|default) ", "", key.lower())
                hide |= opts.get(DETAILS.get(detail), False)
            elif section in ("Test Cases", "Tasks", "Keywords"):
                if line[0].isspace():
                    if key.startswith("[") and key.endswith("]"):
                        hide |= opts.get(DETAILS.get(key[1:-1].lower()), False)
                elif not hidden and opts["generateKeywordHeadings" if section == "Keywords"
                                         else "generateTestHeadings"]:
                    heading = "### " + _escape(key)
        if heading or not groups or groups[-1][1] != hide:
            groups.append((heading, hide, []))
        groups[-1][2].append(line)
    _check(section, 1, "Geen Robot-sectie")
    return groups


def _escape(label):
    return "".join("\\" + c if c in string.punctuation else c for c in label)


def _generate(text, title, opts):
    nl = "\r\n" if "\r\n" in text else "\n"
    pad = int(not text.endswith("\n"))
    lines = (text + nl * pad).splitlines(True)
    for i, line in enumerate(lines, 1):
        _check("robotclaude:" not in line.lower(), i, "Gereserveerde markering")
    groups = _groups(lines, opts)
    bits = "".join(str(int(opts[k])) for k in DEFAULTS)
    out = [f"<!-- {MARK} options {bits} {pad} -->"]
    if opts["generateTitle"]:
        out.extend(["", "# " + _escape(title)])
    if opts["generateTableOfContents"]:
        links = [f"- [{h.lstrip('# ')}](#rc-{i})"
                 for i, (h, _, _) in enumerate(groups) if h]
        if links:
            out.extend(["", *links])
    number = 1
    for i, (heading, hidden, code) in enumerate(groups):
        out.extend(["", f"<!-- {MARK} begin {i} -->"])
        if heading:
            if opts["generateTableOfContents"]:
                out.append(f'<a id="rc-{i}"></a>')
            out.extend(["", heading, ""])
        if hidden:
            for offset, line in enumerate(code):
                _check("-->" not in line and "--!>" not in line and "<!--" not in line,
                       number + offset, "Onveilig HTML-commentaar. Schakel verbergen uit.")
            out.append("<!--")
        number += len(code)
        body = "".join(code)
        fence = "`" * (1 + max([2] + [len(s) for s in re.findall(r"`+", body)]))
        out.extend([fence + "robotframework", body + fence])
        if hidden:
            out.append("-->")
        out.append(f"<!-- {MARK} end {i} -->")
    return nl.join(out) + nl


def _blocks(lines):
    """Match the offsets used by Robot Framework 7.5.1 MarkdownParser."""
    start = None
    blocks = []
    for i, line in enumerate(lines):
        match = re.match(r"(\s*)(`{3,}|~{3,})\s*(\S*)", line)
        if not match:
            _check(start is not None or not re.match(r"\s*(?:>|[-+*] )\s*(?:`{3,}|~{3,})", line),
                   i + 1, "Genest Markdown-blok")
            continue
        indent, fence, language = match.groups()
        tagged = language.lower() in ("robot", "robotframework")
        if start is None:
            _check(indent in ("", " ", "  ", "   "), i + 1, "Genest Markdown-blok")
            start, opening, robot, width = i, fence, tagged, len(indent)
        elif line.strip().startswith(opening) and not line.strip().strip(opening[0]):
            if robot:
                blocks.append((start, i, width))
            start = None
        else:
            _check(robot or not tagged, i + 1, "Robot-blok in ander codeblok")
    if start is not None:
        _check(False, start + 1, "Codeblok zonder afsluiting")
    _check(blocks, 1, "Geen Robot-codeblok")
    return blocks


def _comment(index, lines, offsets, nl):
    # Only prose and syntax live here. The editable Robot code follows verbatim.
    pad = bool(lines and not lines[-1].endswith("\n"))
    meta = json.dumps(offsets if any(offsets) else [], separators=(",", ":"))
    return (f"# {MARK} begin {index} {int(pad)} {meta}{nl}"
            + "".join("# | " + line for line in lines) + nl * pad
            + f"# {MARK} end {index}{nl}")


def _robot(text, title, opts):
    lines = text.splitlines(True)
    blocks = _blocks(lines)
    nl = "\r\n" if "\r\n" in text else "\n"
    markers = [(i, line.rstrip("\r\n")) for i, line in enumerate(lines)
               if "robotclaude:" in line.lower()]
    generated = None
    if markers:
        generated = re.fullmatch(r"<!-- robotclaude:1 options ([01]{12}) ([01]) -->",
                                 markers[0][1])
        _check(generated and markers[0][0] < blocks[0][0], markers[0][0] + 1)
        _check(len(markers) == 1 + 2 * len(blocks), markers[-1][0] + 1)
    result, plain = [], []
    cursor = 0
    for index, (start, end, width) in enumerate(blocks):
        if generated:
            for j, name in enumerate(("begin", "end")):
                at, marker = markers[1 + index * 2 + j]
                _check(marker == f"<!-- {MARK} {name} {index} -->"
                       and (cursor <= at < start if j == 0 else at > end), at + 1)
        code, offsets = [], []
        for line in lines[start + 1:end]:
            offset = min(len(line) - len(line.lstrip()), width) if line.strip() else 0
            offsets.append(line[:offset])
            code.append(line[offset:])
        if index:
            first = next((s.strip() for s in code if s.strip() and not s.lstrip().startswith("#")), "")
            _check(CELLS.split(first, 1)[0] != "...", start + 1,
                   "Vervolgregel in een nieuw codeblok")
        result.append(_comment(index, lines[cursor:start + 1], offsets, nl))
        result.extend(code)
        plain.extend(code)
        cursor = end
    result.append(_comment(len(blocks), lines[cursor:], [], nl))
    if generated:
        opts = dict(zip(DEFAULTS, (c == "1" for c in generated[1])))
        raw = "".join(plain)
        if generated[2] == "1":
            raw = raw.removesuffix(nl)
        if _generate(raw, title, opts) == text:
            return raw, opts
    return "".join(result), opts


def _verify_code(md, robot):
    # Independently follow RF's fence rules, including inside HTML comments.
    # Byte reversibility alone cannot detect an executable line becoming prose.
    expected = []
    close = None
    for line in md.splitlines():
        if close is None:
            match = re.match(r"(\s*)(`{3,}|~{3,})\s*(\S+)", line)
            if match and match[3].lower() in ("robot", "robotframework"):
                indent = len(match[1])
                close = re.compile(rf"\s*{match[2][0]}{{{len(match[2])},}}\s*")
        elif close.fullmatch(line):
            close = None
        elif line.strip() and not line.lstrip().startswith("#"):
            expected.append(line[min(indent, len(line) - len(line.lstrip())):])
    actual = [line for line in robot.splitlines() if line.strip() and not line.lstrip().startswith("#")]
    _check(close is None and expected == actual, 1, "Uitvoerbare regels gewijzigd")


def _markdown(text, title, opts):
    if "robotclaude:" not in text.lower():
        return _generate(text, title, opts)
    lines = text.splitlines(True)
    i = index = 0
    out = []
    while i < len(lines):
        match = re.fullmatch(rf"# {MARK} begin {index} ([01]) (\[.*\])", lines[i].rstrip("\r\n"))
        _check(match, i + 1)
        try:
            offsets = json.loads(match[2])
        except (ValueError, RecursionError):
            _check(False, i + 1)
        _check(all(isinstance(s, str) and re.fullmatch(r"[ \t]{0,3}", s)
                   for s in offsets), i + 1)
        i += 1
        start = i
        while i < len(lines) and lines[i].startswith("# | "):
            out.append(lines[i][4:])
            i += 1
        _check(i > start and i < len(lines)
               and lines[i].rstrip("\r\n") == f"# {MARK} end {index}", i + 1)
        if match[1] == "1":
            out[-1] = out[-1].rstrip("\r\n")
        i += 1
        start = i
        while i < len(lines) and "robotclaude:" not in lines[i].lower():
            offset = offsets[i - start] if i - start < len(offsets) else ""
            out.append(offset + lines[i])
            i += 1
        _check(not offsets or len(offsets) == i - start, start + 1, "Inspringing gewijzigd")
        index += 1
    return "".join(out)


def convert(root: Path, path: str, data: bytes, options: dict) -> bytes:
    opts = settings(root, options)
    bom = b"\xef\xbb\xbf" if data.startswith(b"\xef\xbb\xbf") else b""
    text = data[len(bom):].decode("utf-8")
    bad = re.search(r"\r(?!\n)|[\x00\v\f\x1c-\x1e\x85\u2028\u2029]", text)
    if bad:
        _check(False, text.count("\n", 0, bad.start()) + 1, "Onbekende regelovergang")
    name = Path(path).name
    if name.lower().endswith(".robot.md"):
        result, original = _robot(text, name[:-9], opts)
        inverse = _markdown(result, name[:-9], original)
        _verify_code(text, result)
    elif name.lower().endswith(".robot"):
        result = _markdown(text, name[:-6], opts)
        inverse, _ = _robot(result, name[:-6], opts)
        _verify_code(result, text)
    else:
        raise ValueError("Kies een .robot- of .robot.md-bestand")
    _check(inverse == text, 1, "Terugcontrole mislukt")
    return bom + result.encode("utf-8")
