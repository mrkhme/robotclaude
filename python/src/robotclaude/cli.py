"""Lokale hulp voor opgeslagen Robot Framework-projecten."""

import argparse
import json
import sys
from pathlib import Path

from . import __version__


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(prog="robotclaude", description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""Voorbeelden vanuit de projectmap
  robotclaude status
  robotclaude catalog tests/demo.robot
  robotclaude suggest tests/demo.robot 6 18
  robotclaude references "Open Brow"
  robotclaude check imports . --format json
  robotclaude fix imports tests/demo.robot --diagnostics meldingen.json --dry-run
  robotclaude convert tests/demo.robot
  robotclaude graph . --dependencies tests --level keywords --depth 2

Alleen fix imports --apply schrijft bestanden. Gebruik OPDRACHT --help voor opties.""")
    parser.add_argument("--version", action="version", version=__version__)
    commands = parser.add_subparsers(required=True)
    from . import source_cli, graph_cli, fix_cli
    for module in (source_cli, graph_cli, fix_cli):
        module.register(commands)
    convert = commands.add_parser("convert", help="Geef de omgezette suite op stdout",
                                  epilog="Voorbeeld: robotclaude convert tests/demo.robot")
    convert.add_argument("suite")
    check = commands.add_parser("check", help="Project controleren", epilog="robotclaude check imports .")
    imports = check.add_subparsers(required=True).add_parser("imports", help="Gebruik van imports",
        epilog="Voorbeeld: robotclaude check imports . --format json")
    imports.add_argument("map", type=Path)
    imports.add_argument("--format", choices=("text", "json"), default="text")
    args = parser.parse_args(sys.argv[1:] or ["--help"])
    if hasattr(args, "run"):
        return args.run(args)
    from .domain import Project

    if hasattr(args, "suite"):
        try:
            _, output = Project(Path.cwd()).convert(args.suite.replace(chr(92), "/"), {})
            sys.stdout.buffer.write(output)
            return 0
        except (ValueError, OSError, RuntimeError, OverflowError) as exc:
            print(str(exc), file=sys.stderr)
            return 2

    try:
        result = Project(args.map.resolve(strict=True)).check()
    except (OSError, ValueError, RuntimeError, OverflowError):
        result = {
            "schemaVersion": 1, "complete": False, "findings": [],
            "errors": [{"code": "analysis_failed", "path": ".", "message": "Controle mislukt. Controleer map, toegang en invoer."}],
        }

    if args.format == "json":
        print(json.dumps(result, sort_keys=True, separators=(",", ":")))
    else:
        for item in result["findings"]:
            reason = item.get("reason") or "Geen gebruik gevonden. Verwijdering kan gevolgen hebben."
            print(f"{item['path']}:{item['line']} {item['import']} · {reason}")
        for error in result["errors"]:
            print(f"{error.get('path', '.')}: {error['message']}", file=sys.stderr)
        if not result["complete"]:
            print("Onvolledige controle.", file=sys.stderr)
        elif not result["findings"]:
            print("Geen importmeldingen gevonden.")
    return int(bool(result["findings"])) if result["complete"] else 2


if __name__ == "__main__":
    sys.exit(main())
