"""Static sources. A Libdoc describes a module, never import it."""
from collections import Counter
from dataclasses import dataclass, field
import json
import re

MODULE = re.compile(r"[a-z_]\w*(?:\.[a-z_]\w*)*", re.I | re.ASCII)
VARIABLE = re.compile(r"[$@&%]\{")
CELLS = re.compile(r" {2,}|\t+")


def normalize(name):
    return name.replace(" ", "").replace("_", "").lower()


@dataclass
class Keyword:
    name: str
    line: int
    private: bool = False


@dataclass
class Source:
    path: str
    kind: str = "Resource"
    revision: int = 0
    keywords: list[Keyword] = field(default_factory=list)
    resources: list[str] = field(default_factory=list)
    libraries: list[str] = field(default_factory=list)
    unsafe: str = ""
    repair_risk: bool = False


def libdoc(text, module):
    try:
        doc = json.loads(text)
    except (ValueError, RecursionError):
        raise ValueError("Ongeldige JSON") from None
    if (not isinstance(doc, dict) or doc.get("specversion") != 4
            or doc.get("type") != "LIBRARY" or doc.get("name") not in (module, module.split(".")[-1])
            or not isinstance(doc.get("inits"), list) or not isinstance(doc.get("keywords"), list)):
        raise ValueError("Verwacht Libdoc 4 met passende librarynaam, inits en keywords")
    for init in doc["inits"]:
        if (not isinstance(init, dict) or not isinstance(init.get("args"), list)
                or any(not isinstance(arg, dict) or arg.get("required") is not False for arg in init["args"])):
            raise ValueError("Verplichte of onbekende constructorargumenten")
    for kw in doc["keywords"]:
        if (not isinstance(kw, dict) or not isinstance(kw.get("name"), str) or not kw["name"].strip()
                or not isinstance(kw.get("tags"), list) or not all(isinstance(tag, str) for tag in kw["tags"])
                or not isinstance(kw.get("private", False), bool)):
            raise ValueError("Ongeldige keywordvelden")
        name = kw["name"]
        if (kw.get("private") or any(tag.lower() == "robot:private" for tag in kw["tags"])
                or name.strip() != name or VARIABLE.search(name)
                or re.search(r"[\x00-\x1f\x7f-\x9f\u2028\u2029\ud800-\udfff\\|]| {2}|^#", name)):
            continue
        number = kw.get("lineno")
        yield Keyword(name, number - 1 if type(number) is int and 0 < number < 2**53 else -1)


def libraries(config, read, error):
    if not isinstance(config, list):
        error("config", "", "robotclaude.libraries moet een lijst zijn")
        return
    counts = Counter(item["name"].lower() for item in config
                     if isinstance(item, dict) and isinstance(item.get("name"), str))
    for i, item in enumerate(config):
        name = item.get("name") if isinstance(item, dict) else None
        if not isinstance(name, str) or not MODULE.fullmatch(name):
            error("config", "", f"robotclaude.libraries[{i}] heeft een ongeldige modulenaam")
            continue
        if counts[name.lower()] != 1:
            error("config", "", name + ": dubbele configuratie")
            continue
        path = item.get("libdoc")
        if not isinstance(path, str) or not path.lower().endswith(".json"):
            error("config", "", name + ": verwacht relatief JSON-pad")
            continue
        path = path.replace("\\", "/")
        try:
            text, revision = read(path)
        except (OSError, ValueError):
            error("libdoc", "", name + ": onleesbaar of buiten de workspace")
            continue
        try:
            yield Source(name, "Library", revision, list(libdoc(text, name)))
        except ValueError as exc:
            error("libdoc", path, name + ": " + str(exc))
