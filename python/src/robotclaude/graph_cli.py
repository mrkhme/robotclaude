"""Read-only project graph and dependency filters."""
import argparse
import json
from pathlib import Path
import sys

from .domain import Project


def register(commands):
    parser = commands.add_parser(
        "graph", help="Importpaden en impact als Markdown of JSON",
        description="Toon de volledige projectgraaf of filter op projectrelatieve paden of lib:Naam.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="Voorbeelden\n  robotclaude graph . --usage\n"
               "  robotclaude graph . --impact lib:Collections --format json\n"
               "  robotclaude graph . --dependencies tests/demo.robot",
    )
    parser.add_argument("map", type=Path, help="Projectmap")
    parser.add_argument("--format", choices=("markdown", "json"), default="markdown",
                        help="Markdown met Mermaid (standaard) of gestructureerde graaf")
    parser.add_argument("--usage", action="store_true", help="Markeer mogelijk ongebruikte imports")
    parser.add_argument("--interpreter", help="Absoluut interpreterpad voor lokale metadata")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--impact", nargs="+", metavar="ID", help="Volg imports naar alle gebruikers")
    group.add_argument("--dependencies", nargs="+", metavar="ID", help="Volg imports naar alle bronnen")
    parser.set_defaults(run=run)


def run(args):
    request = {"method": "graph", "usage": args.usage, "interpreter": args.interpreter}
    if args.impact or args.dependencies:
        request["direction"] = "impact" if args.impact else "dependencies"
        request["starts"] = [p.replace("\\", "/") for p in args.impact or args.dependencies]
    try:
        root = args.map.resolve(strict=True)
        if not root.is_dir():
            raise ValueError("Kies een projectmap")
        result = Project(root).request(request)
    except (OSError, ValueError, RuntimeError, OverflowError) as exc:
        print(str(exc), file=sys.stderr)
        return 2

    if args.format == "json":
        print(json.dumps({key: result[key] for key in ("nodes", "edges", "suites", "errors")}))
    else:
        sys.stdout.buffer.write(result["markdown"].encode())
        for error in result["errors"]:
            print(f"{error['path'] or '.'} · {error['message']}", file=sys.stderr)
    return 2 if result["errors"] else 0
