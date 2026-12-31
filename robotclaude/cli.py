"""Alleen-lezen controle van opgeslagen bestanden."""

import argparse
import json
import sys
from pathlib import Path

from . import __version__


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(prog="robotclaude", description=__doc__)
    parser.add_argument("--version", action="version", version=__version__)
    check = parser.add_subparsers(required=True).add_parser("check", help="Project controleren")
    imports = check.add_subparsers(required=True).add_parser("imports", help="Gebruik van imports")
    imports.add_argument("map", type=Path)
    imports.add_argument("--format", choices=("text", "json"), default="text")
    args = parser.parse_args()
    from .domain import Project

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
