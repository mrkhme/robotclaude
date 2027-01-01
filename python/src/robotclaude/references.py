"""Pinned offline names for explicit completion and catalog information."""
import hashlib
from importlib.resources import files
import json
from pathlib import Path

from .sources import Keyword, Source, normalize

PINS = {
    "DatabaseLibrary": "c0a2463bf44fbec695cbc51b7f6760368a4152239cc664532dff5758794f02e6",
    "SSHLibrary": "b8334f61ed729a719d104d08728cf8126161fd27b51a1d2c270afcb6f6244200",
    "Browser": "371ecb3c331ab9a7927e731f332f82a4e36f67c51ad4b33a1b654a14a9d2778d",
    "SeleniumLibrary": "42ee598bdd5af060b69e8339d907cbfe5bf5c3cf80b060911aed130cc7287873",
    "RequestsLibrary": "4b0a147d5d579893be3bb2e1c944c2273e461b780a69a5d32d60ea318b86d841",
}


def read(module):
    return files("robotclaude").joinpath(module + ".json").read_bytes().replace(b"\r\n", b"\n")


def offline_sources(imports, environment, libs, root):
    """Only for comparing direct use before and after an immediate edit."""
    missing = {module for module in PINS if "lib:" + module in imports
               and not (root / module).exists() and not (root / (module + ".py")).exists()}
    if not missing:
        return
    names = {}
    for hit in references("", environment, libs)["hits"]:
        module = hit["module"]
        if module in missing and hit["status"] == "afwezig":
            names.setdefault(module, []).append(Keyword(hit["name"], -1))
    for module, keywords in names.items():
        yield Source(module, "Library", int(PINS[module][:13], 16), keywords)


def references(prefix, environment, libs):
    site, packages = environment
    versions = {name: version for name, version, _ in packages}
    hits, issues = [], []
    term = normalize(prefix.strip())
    for module, digest in PINS.items():
        try:
            raw = read(module)
            if hashlib.sha256(raw).hexdigest() != digest:
                raise ValueError
            data = json.loads(raw)
        except (OSError, ValueError, KeyError):
            issues.append(module + " · referentie ontbreekt of integriteitscontrole mislukt")
            continue
        package = data["package"]
        version = data["version"]
        source = f"https://pypi.org/project/{package}/{version}/"
        local = [s for s in libs if s.path.lower() == module.lower()]
        installed = versions.get(package)
        state = "onbekend"
        if installed:
            state = installed + " geïnstalleerd · keyword niet lokaal bevestigd"
        elif site and not any((Path(site) / path).exists() for path in (module, module+".py")):
            state = "afwezig"
        for name in data["names"]:
            if not normalize(name).startswith(term):
                continue
            status = state
            if local:
                known = len(local) == 1 and any(normalize(k.name) == normalize(name) for k in local[0].keywords)
                status = "in lokale catalogus" if known else "niet bevestigd in lokale catalogus"
                if installed:
                    status += " · versie " + installed
            hits.append(dict(name=name, module=module, package=package, version=version,
                             source=source, status=status))
    return {"hits": sorted(hits, key=lambda h: (normalize(h["name"]) != term, h["name"], h["module"])),
            "issues": issues}
