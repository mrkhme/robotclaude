"""Read-only access to the same source queries as the editor."""
import argparse
import json
from pathlib import Path
import sys


def register(commands):
    def command(name, summary, example):
        parser = commands.add_parser(name, help=summary, description=summary,
                                     epilog=f"Voorbeeld: robotclaude {name} {example}")
        parser.add_argument("--root", type=Path, default=Path("."), metavar="MAP",
                            help="Projectmap, standaard de huidige map")
        parser.add_argument("--interpreter", metavar="PAD",
                            help="Absoluut pad voor lokale metadata, standaard de eigen interpreter")
        parser.set_defaults(run=run, method=name)
        return parser

    command("status", "Toon configuratie, omgeving en projectstempel als JSON", "--root .")
    refs = command("references", "Zoek in de offline libraryreferenties als JSON", '"Open Brow"')
    refs.add_argument("prefix", nargs="?", default="", help="Begin van de keywordnaam, standaard alles")
    catalog = command("catalog", "Toon importeerbare keywords en bronnen als JSON", "tests/demo.robot")
    suggest = command("suggest", "Toon aanvullingen met importvoorstel als JSON", "tests/demo.robot 6 18")
    for parser in (catalog, suggest):
        parser.add_argument("target", metavar="BESTAND", help="Suite of resource relatief aan de projectmap")
    suggest.add_argument("line", type=positive, metavar="REGEL", help="Regel vanaf 1")
    suggest.add_argument("column", type=positive, metavar="KOLOM",
                         help="Cursor direct na de keywordnaam, vanaf 1 in UTF-16-eenheden")


def positive(text):
    value = int(text)
    if value < 1:
        raise argparse.ArgumentTypeError("Regel en kolom beginnen bij 1")
    return value


def run(args):
    from .domain import Project

    request = {"method": args.method, "interpreter": args.interpreter}
    if args.method in ("catalog", "suggest"):
        request["target"] = args.target.replace("\\", "/")
    if args.method == "suggest":
        request.update(method="completion", line=args.line - 1, character=args.column - 1)
    if args.method == "references":
        request["prefix"] = args.prefix
    try:
        result = Project(args.root.resolve(strict=True)).request(request)
    except (OSError, ValueError, RuntimeError, OverflowError) as exc:
        print(str(exc), file=sys.stderr)
        return 2
    print(json.dumps(result, ensure_ascii=False, sort_keys=True))
    return 2 if result["errors"] or result.get("issues") else 0
