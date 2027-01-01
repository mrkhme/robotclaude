"""Read distribution metadata without starting the selected interpreter."""
import hashlib
import os
from pathlib import Path
import re
import sys

from .sources import Keyword, MODULE, Source, libdoc
from .standard import STANDARD


def local(path):
    if not path.is_absolute() or str(path).startswith("\\\\") or ".." in path.parts:
        raise ValueError
    for part in (*reversed(path.parents), path):
        if part.is_symlink() or part.is_junction():
            raise ValueError
    return path


def environment(interpreter):
    if interpreter is None:
        interpreter = sys.executable
    try:
        exe = local(Path(interpreter))
        if not exe.is_file():
            raise ValueError
        base = exe.parent.parent if exe.parent.name.lower() == "scripts" else exe.parent
        site = local(base / "Lib/site-packages")
        packages = []
        with os.scandir(site) as entries:
            for entry in entries:
                if not entry.name.endswith(".dist-info") or not entry.is_dir(follow_symlinks=False):
                    continue
                name, _, version = entry.name[:-10].rpartition("-")
                if not name or not re.fullmatch(r"[\w.+!]+", version):
                    continue
                packages.append((name.lower().replace("_", "-"), version, entry.name))
        return str(site), tuple(sorted(packages))
    except (ValueError, TypeError, OSError):
        return "", ()


def metadata(state):
    site, packages = state
    notes = []
    sources = []
    if not site:
        notes.append("Interpreter of site-packages ontbreekt. Geïnstalleerde libraries onbekend.")
    for package, version, directory in packages:
        folder = Path(site) / directory
        try:
            if folder.is_junction() or folder.is_symlink():
                raise ValueError
            files = sorted(folder.glob("*.libdoc.json"))
            if not files and package.startswith("robotframework-") and package != "robotframework-robotclaude":
                notes.append(f"{package} {version} zonder statische Libdoc")
            for file in files:
                module = file.name[:-len(".libdoc.json")]
                if not MODULE.fullmatch(module) or local(file).stat().st_size > 8_000_000:
                    raise ValueError
                data = file.read_bytes()
                keywords = list(libdoc(data.decode("utf8"), module))
                revision = int(hashlib.sha256(data).hexdigest()[:13], 16)
                sources.append(Source(module, "Library", revision, keywords))
                notes.append(f"{module} via {package} {version}")
        except (OSError, ValueError) as exc:
            notes.append(f"{package} {version} · metadata onbruikbaar · {exc}")
    return sources, notes


def automatic(config, installed, root, site):
    reserved = {str(item.get("name")).lower() for item in config if isinstance(item, dict)} if isinstance(config, list) else set()
    for name, names in STANDARD.items():
        if name == "BuiltIn":
            continue
        if name in ("Telnet", "Dialogs"):
            module = "telnetlib" if name == "Telnet" else "tkinter"
            if not site or not any((base / file).is_file() for base in (Path(site), Path(site).parent)
                                   for file in (module + ".py", module + "/__init__.py")):
                continue
        if name.lower() not in reserved and not (root / (name + ".py")).exists() and not (root / name).exists():
            yield Source(name, "Library", keywords=[Keyword(k, -1) for k in names])
        reserved.add(name.lower())
    for source in installed:
        if source.path.lower() not in reserved and source.path.lower() != "builtin":
            yield source
