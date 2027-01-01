"""Read-only project graph and dependency filters."""
import argparse
import json
from pathlib import Path
import sys

from .domain import Project


def register(commands):
    parser = commands.add_parser(
        "graph", help="Importpaden als Markdown, Mermaid of JSON",
        description="Toon de volledige projectgraaf of filter op projectrelatieve paden of lib:Naam.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="Voorbeelden\n  robotclaude graph . --usage\n"
               "  robotclaude graph . --dependencies tests/shopping --level keywords --depth 2 --format mmd\n"
               "  robotclaude graph . --dependencies tests/demo.robot",
    )
    parser.add_argument("map", type=Path, help="Projectmap")
    parser.add_argument("--format", choices=("markdown", "mmd", "json"), default="markdown",
                        help="Markdown (standaard), Mermaid of JSON")
    parser.add_argument("--usage", action="store_true", help="Markeer mogelijk ongebruikte imports")
    parser.add_argument("--interpreter", help="Absoluut interpreterpad voor lokale metadata")
    parser.add_argument("--level", choices=("folders", "files", "keywords"), default="files")
    parser.add_argument("--depth", type=int, choices=range(-1, 4), default=-1, help="-1 voor alle stappen")
    parser.add_argument("--no-group-by-folder", action="store_true")
    parser.add_argument("--exclude-library", action="append", default=[], metavar="NAAM")
    parser.add_argument("--exclude-resource", action="append", default=[], metavar="GLOB")
    parser.add_argument("--max-keywords-per-edge", type=int, default=5)
    parser.add_argument("--dependencies", nargs="+", metavar="ID", help="Volg imports naar alle bronnen")
    parser.set_defaults(run=run)


def run(args):
    request = {"method": "graph", "usage": args.usage, "interpreter": args.interpreter}
    request.update(level=args.level, depth=args.depth, format=args.format, groupByFolder=not args.no_group_by_folder,
                   excludeLibraries=args.exclude_library, excludeResources=args.exclude_resource,
                   maxKeywordsPerEdge=args.max_keywords_per_edge)
    if args.dependencies:
        request["direction"] = "dependencies"
        request["starts"] = [p.replace("\\", "/") for p in args.dependencies]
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
