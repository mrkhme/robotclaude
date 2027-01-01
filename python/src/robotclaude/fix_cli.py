"""Explicit import edits on saved files. RobotCode diagnostics are data, never executed."""
import hashlib
import json
import os
from pathlib import Path
from tempfile import NamedTemporaryFile

from .actions import replacement
from .domain import Project
from .sources import normalize


def register(commands):
    fix = commands.add_parser("fix", help="Importvoorstellen en expliciet herstel")
    imports = fix.add_subparsers(required=True).add_parser(
        "imports", help="Herstel, aanvulling en opruiming voor opgeslagen bestanden",
        description="Zonder filter worden ook overbodige en verdwenen imports beoordeeld. "
                    "Gebruik projectrelatieve paden vanuit de huidige map. JSON op stdout.",
        epilog="robotclaude fix imports tests/a.robot --diagnostics meldingen.json --dry-run\n"
               "robotclaude fix imports tests/a.robot --remove 2 --apply")
    imports.add_argument("files", nargs="+", help="Een of meer .robot- of .resource-bestanden")
    imports.add_argument("--interpreter", help="Interpreter voor lokale metadata")
    imports.add_argument("--diagnostics", help="RobotCode-meldingen met actuele projectstamp (JSON)")
    imports.add_argument("--stamp", help="Eis dezelfde projectstamp als bij een eerder voorstel")
    imports.add_argument("--choose", action="append", default=[], metavar="NAAM=PAD",
                         help="Kies een projectpad of librarynaam per keyword")
    mode = imports.add_mutually_exclusive_group()
    mode.add_argument("--line", type=int, help="Alleen de ontbrekende aanroep op deze regel (vanaf 1)")
    for variant, help_text in (("missing", "Herstel paden en vul ontbrekende imports aan"),
                               ("broken", "Herstel alleen kapotte regels"),
                               ("unused", "Verwijder alleen aantoonbaar ongebruikte imports")):
        mode.add_argument("--" + variant, action="store_const", dest="variant", const=variant, help=help_text)
    imports.add_argument("--replace", action="append", metavar="REGEL=ID",
                      help="Kies een vervanging per ontbrekende Resource-regel (vanaf 1, herhaalbaar)")
    mode.add_argument("--remove", type=int, help="Verwijder alleen deze ongebruikte importregel (vanaf 1)")
    write = imports.add_mutually_exclusive_group()
    write.add_argument("--dry-run", action="store_true", help="Toon alleen het voorstel (standaard)")
    write.add_argument("--apply", action="store_true", help="Vervang het bestand na hercontrole")
    imports.set_defaults(run=run)


def diagnostics(project, args, name):
    if not args.diagnostics:
        return None, [], []
    path = project._local(args.diagnostics.replace("\\", "/"))
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    if not isinstance(data, dict) or not isinstance(data.get("files"), dict) or not data.get("stamp"):
        raise ValueError("Diagnosebestand mist stamp of files")
    rows = data["files"].get(name)
    if not isinstance(rows, list):
        raise ValueError("Geen diagnoses voor dit bestand")
    ranges, broken = [], []
    for d in rows:
        if not isinstance(d, dict) or d.get("source") != "robotcode":
            raise ValueError("Verwacht RobotCode-diagnoses")
        span = d.get("range")
        if (not isinstance(span, list) or len(span) != 4
                or not all(type(n) is int and n >= 0 for n in span)):
            raise ValueError("Ongeldig diagnosebereik")
        if d.get("code") == "KeywordNotFound":
            ranges.append(span)
        elif d.get("code") == "ResourceNotFound":
            broken.append(span)
        else:
            raise ValueError("Verwacht KeywordNotFound of ResourceNotFound")
    return data["stamp"], ranges, broken


def proposal(args, name, written=None):
    project = Project(Path.cwd())

    def query(request):
        result = project.request(request)
        if written:
            result["stamp"] = project.stamp(result["errors"], written)
        return result

    if not name.lower().endswith((".robot", ".resource")):
        raise ValueError("Kies een .robot- of .resource-bestand")
    path = project._local(name)
    if path.stat().st_nlink != 1:
        raise ValueError("Bestand met meerdere koppelingen")
    req = dict(target=name, interpreter=args.interpreter)
    if args.replace and (args.remove is not None or args.line is not None or args.variant == "unused"):
        raise ValueError("Gebruik --replace bij padherstel")
    if args.remove is not None:
        if args.choose or args.diagnostics:
            raise ValueError("Gebruik --remove afzonderlijk")
        result = query(dict(req, method="review"))
        line = args.remove - 1
        item = next((i for i in result["items"] if i["file"] == name and i["line"] == line), None)
        if not item or item.get("continued") or item.get("reason"):
            raise ValueError((item or {}).get("reason") or "Geen veilig verwijderbare import op deze regel")
        text = project.files[name][0]
        lines = text.split("\n")
        if lines[line].removesuffix("\r") != item["text"]:
            raise ValueError("Importregel gewijzigd")
        del lines[line]
        return {"stamp": result["stamp"], "remove": item}, "\n".join(lines)

    stamp, ranges, broken = diagnostics(project, args, name)
    if args.line is not None:
        ranges = [r for r in ranges if r[0] == args.line - 1]
        if len(ranges) != 1:
            raise ValueError("Geen unieke RobotCode KeywordNotFound op deze regel")
        req.update(method="fix", line=args.line - 1)
    else:
        selected = {}
        for pair in args.replace or []:
            line, sep, identity = pair.partition("=")
            if not sep or int(line) - 1 not in {r[0] for r in broken}:
                raise ValueError("Geen ontbrekend pad voor --replace")
            ids = selected.setdefault(str(int(line) - 1), [])
            if identity:
                ids.append(identity)
        req.update(method="batch", ranges=ranges, broken=broken, selected=selected,
                   variant=args.variant or "all")
    result = query(req)
    if stamp is not None and stamp != result["stamp"]:
        raise ValueError("Bronnen of configuratie gewijzigd sinds de RobotCode-meldingen")
    if result["errors"]:
        raise ValueError(result["errors"][0]["message"])
    text = project.files[name][0]
    if args.line is not None:
        call = result.get("call")
        line, start, end_line, end = ranges[0]
        if not call or line != end_line or (start, end) != (call["start"], call["end"]):
            raise ValueError("Diagnose past niet op de aanroep")
        items = result["items"]
        if args.choose:
            keyword, _, path = args.choose[0].partition("=")
            items = [i for i in items if i["path"] == path and i["normalized"] == normalize(keyword)]
            if len(args.choose) != 1 or not items:
                raise ValueError("Ongeldige bronkeuze")
        if len(items) != 1:
            result["reasons"].append("Kies één bron met --choose NAAM=PAD")
            return result, None
        result["edit"] = items[0]["edit"]
        return result, replacement(text, result["edit"])
    if result["reasons"]:
        raise ValueError(" · ".join(result["reasons"]))
    if any(str(row["line"]) not in selected for row in result["rows"]):
        result["skipped"].append("Kies per pad met --replace REGEL=ID of sla over met REGEL=.")
        return result, None
    if not stamp and not result.get("edit") and args.variant not in ("unused", "broken"):
        raise ValueError("Actuele RobotCode KeywordNotFound of ResourceNotFound ontbreekt. "
                         "Gebruik --diagnostics. RobotCode analyze kan projectcode laden en wordt niet gestart.")
    choices = {}
    groups = {g["normalized"]: g for g in result["groups"]}
    for pair in args.choose:
        keyword, sep, source = pair.partition("=")
        key = normalize(keyword)
        matches = [i for i in groups.get(key, {}).get("items", []) if i["path"] == source]
        if not sep or key not in groups or (source and len(matches) != 1) or key in choices:
            raise ValueError("Ongeldige of dubbele bronkeuze voor " + keyword)
        choices[key] = matches[0]["id"] if source else None
    if choices:
        result = query(dict(req, choices=choices))
        if result["stamp"] != stamp:
            raise ValueError("Bronnen gewijzigd tijdens bronkeuze")
    if any(len(g["items"]) > 1 and key not in choices for key, g in groups.items()):
        result["skipped"].append("Meerdere bronnen. Gebruik --choose NAAM=PAD.")
    if result["skipped"] or not result.get("edit"):
        return result, None
    after = replacement(text, result["edit"])
    if args.replace:
        result["after"] = after
    return result, after


def apply(args, name, result, after, written):
    path = Project(Path.cwd())._local(name)
    if not os.access(path, os.W_OK):
        raise ValueError("Bestand is alleen-lezen")
    before = hashlib.sha256(path.read_bytes()).hexdigest()
    data = after.encode("utf-8")
    temporary = NamedTemporaryFile(dir=path.parent, delete=False)
    try:
        with temporary:
            temporary.write(data)
        os.chmod(temporary.name, path.stat().st_mode)
        if proposal(args, name, written) != (result, after):
            raise ValueError("Bronnen of voorstel gewijzigd")
        os.replace(temporary.name, path)
        written[name] = before, hashlib.sha256(data).hexdigest()
    finally:
        Path(temporary.name).unlink(missing_ok=True)


def run(args):
    files = []
    seen = set()
    pending = []
    code = 0
    for raw in args.files:
        name = raw.replace("\\", "/")
        report = {"path": name, "applied": False}
        files.append(report)
        try:
            if os.path.normcase(name) in seen:
                raise ValueError("Bestand al opgegeven")
            seen.add(os.path.normcase(name))
            result, after = proposal(args, name)
            if args.stamp is not None and args.stamp != result["stamp"]:
                raise ValueError("Bronnen gewijzigd sinds het eerdere voorstel")
            report["proposal"] = result
            if after is None:
                report["error"] = "Geen veilig voorstel. Controleer bronnen en keuzes."
                code = max(1, code)
            elif args.apply:
                pending.append((report, after))
        except (ValueError, OSError, RuntimeError, OverflowError) as exc:
            report["error"] = str(exc)
            code = 2
    written = {}
    for report, after in pending:
        try:
            apply(args, report["path"], report["proposal"], after, written)
            report["applied"] = True
        except (ValueError, OSError, RuntimeError, OverflowError) as exc:
            report["error"] = str(exc)
            code = 2
    print(json.dumps({"files": files}, ensure_ascii=False, sort_keys=True))
    return code
