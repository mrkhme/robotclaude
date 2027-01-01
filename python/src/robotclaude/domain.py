"""One project per editor workspace folder, or per CLI invocation."""
import hashlib
import json
import os
from pathlib import Path
import re
import tomllib

from .actions import actions
from .automatic import automatic, environment, metadata
from .catalog import RESOURCE_TYPES, Catalog, resource_source
from .sources import libraries
from .usage import inspect, review

EXCLUDED = {".git", ".venv", "node_modules", ".vscode-test", ".tools", ".work",
            "dist", "out", "build", "coverage"}
SUITES = (".robot", ".resource", ".robot.md")


def allowed(name):
    return (isinstance(name, str) and not re.search(r'[:*?"<>|\\\x00-\x1f\x7f-\x9f]', name)
            and all(part and not part.endswith((".", " ")) and part.lower() not in EXCLUDED
                    and not os.path.isreserved(part) for part in name.split("/")))


class Project:
    def __init__(self, root, excluded=()):
        self.root = Path(root).resolve()
        self.excluded = tuple(p.lower().rstrip("/") + "/" for p in excluded)
        self.buffers = {}
        self.sources = {}
        self.environment = None
        self.inventory_ready = False
        self.files = {}
        self.errors = []
        self.catalog = None

    def _error(self, code, path, message):
        self.errors.append({"code": code, "path": path, "message": message})

    def _allowed(self, name):
        return allowed(name) and not (name.lower() + "/").startswith(self.excluded)

    def _local(self, name):
        if not self._allowed(name):
            raise ValueError("Ongeldig lokaal pad")
        path = self.root
        for part in name.split("/"):
            path = path / part
            if path.is_symlink() or path.is_junction():
                raise ValueError("Link buiten de catalogus")
        if path.resolve(strict=True) != path or not path.is_file():
            raise ValueError("Geen lokaal bestand")
        return path

    def _read(self, name):
        disk = self._local(name).read_bytes()
        text = self.buffers[name] if name in self.buffers else disk.decode("utf-8")
        digest = hashlib.sha256(disk).hexdigest()
        if name in self.buffers and text.encode("utf-8") != disk:
            digest += hashlib.sha256(text.encode("utf-8")).hexdigest()
        self.files[name] = (text, digest)
        return text, int(digest[-13:], 16)

    def _walk(self, folder=""):
        try:
            with os.scandir(self.root / folder) as scan:
                entries = sorted(scan, key=lambda e: e.name)
        except OSError:
            self._error("unreadable", folder, "Onleesbare projectmap")
            return
        for entry in entries:
            name = folder + "/" + entry.name if folder else entry.name
            if not self._allowed(name):
                continue
            try:
                if entry.is_symlink() or entry.is_junction():
                    self._error("link", name, "Link of junction overgeslagen")
                elif entry.is_dir(follow_symlinks=False):
                    yield from self._walk(name)
                elif name.lower().endswith(SUITES):
                    yield name
            except OSError:
                self._error("unreadable", name, "Onleesbare bron")

    def _config(self, req):
        self.origin = "standaard"
        config = []
        try:
            text, _ = self._read("pyproject.toml")
            table = tomllib.loads(text.removeprefix("\ufeff")).get("tool", {}).get("robotclaude", {})
            if not isinstance(table, dict):
                raise ValueError
            if "libraries" in table:
                self.origin = "pyproject.toml"
                config = table["libraries"]
        except FileNotFoundError:
            pass
        except (OSError, ValueError, AttributeError, RecursionError):
            self._error("config", "pyproject.toml", "Ongeldige of onleesbare projectconfiguratie")
        if "libraries" in req:
            self.origin = "VS Code"
            config = req["libraries"]
        self.config = config
        self.libs = [s for s in libraries(config, self._read, self._error) if s.path.lower() != "builtin"]
        # Keep the historical benchmark on its fixed, explicitly configured corpus.
        self.explicit_only = req["method"] == "trial"
        if not self.explicit_only:
            self.libs.extend(automatic(config, self.installed, self.root, self.environment[0]))

    def _load(self, req):
        self.inventory_ready = False
        self.catalog = None
        self.override = req.get("libraries", ())
        self.errors = []
        self.files.clear()
        self._config(req)
        names = set(self._walk())
        names.update(name for name in self.buffers if name.lower().endswith(SUITES))
        if not names:
            self._error("empty", "", "Geen Robot Framework-bronnen gevonden")
        for name in sorted(names):
            if name.lower().endswith(".robot.md"):
                self._error("unsupported", name, "Niet-ondersteunde suite " + name)
                continue
            try:
                self._read(name)
            except (OSError, ValueError):
                self._error("unreadable", name, "Onleesbaar bestand " + name)

        # Review and graph have a fresh inventory even before a keyword lookup
        # builds the catalog. Reuse it for the initial proposal only.
        self.inventory_ready = True

    def _editor(self, req):
        target = req["target"]
        if not self._allowed(target) or not target.lower().endswith((".robot", ".resource")):
            raise ValueError("Ongeldig doel")
        if self.catalog is None:
            resources = {}
            for path, (text, digest) in self.files.items():
                if path.lower().endswith(RESOURCE_TYPES):
                    cached = self.sources.get(path)
                    resources[path] = (cached if cached and cached[0] == digest else
                                       (digest, resource_source(path, text, int(digest[-13:], 16))))
            self.sources = resources
            self.catalog = Catalog([source for _, source in resources.values()] + self.libs)
        if target not in self.files:
            raise ValueError("Doel niet beschikbaar")
        def external(prefix):
            from .references import references
            return references(prefix, self.environment, self.libs)["hits"]

        result = actions(self.catalog, target, self.files[target][0], req, external, self)
        if "reasons" in result:
            result["reasons"][:0] = [e["message"] for e in self.errors]
        return result

    def convert(self, name, options):
        from .markdown import convert

        path = self._local(name)
        if not name.lower().endswith((".robot", ".robot.md")):
            raise ValueError("Kies een .robot of .robot.md")
        data = path.read_bytes()
        return data, convert(self.root, name, data, options)

    def request(self, req):
        method = req["method"]
        updates = req.get("buffers", {})
        for name, text in updates.items():
            if self._allowed(name):
                if text is None:
                    self.buffers.pop(name, None)
                else:
                    self.buffers[name] = text
        if method == "convert":
            import base64

            # The next catalog request must still incorporate the buffer delta.
            self.inventory_ready = False
            name = req["target"]
            try:
                data, output = self.convert(name, req.get("options", {}))
                if len(output) >= 12 * 1024 * 1024 - 1024:
                    raise ValueError("Conversie te groot voor de editor")
                return {"origin": "conversie", "errors": [],
                        "stamp": hashlib.sha256(output).hexdigest(),
                        "sourceHash": hashlib.sha256(data).hexdigest(),
                        "data": base64.b64encode(output).decode("ascii")}
            except (OSError, ValueError, RuntimeError, OverflowError) as exc:
                return {"origin": "conversie", "stamp": "", "sourceHash": "", "data": "",
                        "errors": [{"code": "conversion", "path": name, "message": str(exc)}]}
        # Review reads the disk again, including files shadowed by dirty buffers.
        # Interactive requests reuse the catalog until a source changes.
        state = environment(req.get("interpreter"))
        if state != self.environment or method == "status" or req.get("refresh"):
            self.environment = state
            self.installed, self.notes = metadata(state)
            self.inventory_ready = False
        changed = set(req.get("changed", ())) | updates.keys()
        # A file can disappear during Quick Pick before VS Code delivers the watcher event.
        if (method in ("review", "status", "graph") or not self.inventory_ready
                or (self.catalog is None and method != "batch")
                or (method == "batch" and (req.get("choices") or req.get("selected") or req.get("variant") in ("all", "unused", "broken")))
                or self.explicit_only != (method == "trial")
                or req.get("libraries", ()) != self.override
                or any(not p.lower().endswith(".robot") for p in changed)):
            self._load(req)
        else:
            if changed:
                self.catalog = None
            for name in changed:
                self.files.pop(name, None)
                try:
                    self._read(name)
                except (OSError, ValueError):
                    pass
        errors = self.errors.copy()
        result = {"origin": self.origin, "errors": errors}
        if method in ("catalog", "status"):
            missing = [f"{name} · {dep} niet bevestigd" for name, dep in (("Telnet", "telnetlib"), ("Dialogs", "tkinter"))
                       if not any(s.path == name for s in self.libs)]
            result["notes"] = self.notes + missing + ["Robot Framework 7.5.1 · BuiltIn via RobotCode · Remote dynamisch"]
        if method in ("review", "graph"):
            files = {p: text for p, (text, _) in self.files.items() if p.lower().endswith((".resource", ".robot"))}
        if method == "catalog":
            from .references import references
            data = references("", self.environment, self.libs)
            result["notes"].extend(data["issues"])
            result["notes"].extend(dict.fromkeys(
                f'{h["module"]} · {h["package"]} {h["version"]} · {h["status"]} · {h["source"]}'
                for h in data["hits"]))
        if method == "references":
            from .references import references

            result.update(references(req.get("prefix", ""), self.environment, self.libs))
        elif method == "graph":
            from .graph import graph

            from .diagram import markdown

            result.update(graph(files, self.libs, errors, req))
            scope = sorted(set(req.get("starts", [])))
            target = [scope, req.get("level", "files"), req.get("depth", -1), req.get("format", "markdown")]
            result["identity"] = hashlib.sha256(json.dumps(target).encode()).hexdigest()
            result["markdown"] = markdown(result, req)
        elif method == "review":
            incomplete = errors[0]["message"] if errors else ""
            target = req.get("target")

            def report(code, path, message):
                errors.append({"code": code, "path": path, "message": message})

            proof = {} if req.get("automatic") else None
            libs = self.libs
            immediate = req.get("automatic") == "immediate"
            if immediate and target in files:
                from .references import offline_sources

                imports = {edge.source for edge in inspect(target, files[target]).imports}
                libs = [*libs, *offline_sources(imports, self.environment, libs, self.root)]
            result["items"] = list(review(files, libs, incomplete, report, immediate=immediate,
                                          proof=proof, target=target))
            # review already excludes load failures and uncertain consumers of target.
            # A separate suite's unsupported syntax need not block this edit.
            if proof is not None and proof.get("ready"):
                dependencies = sorted((p, digest) for p, (_, digest) in self.files.items() if p != target)
                context = [self.config, self.environment, [(s.path, s.revision) for s in libs], dependencies]
                proof["context"] = hashlib.sha256(json.dumps(context, sort_keys=True).encode()).hexdigest()
                previous = req.get("prior") or {}
                result["removals"] = [
                    item for item in result["items"]
                    if item["file"] == target and not item.get("reason") and not item.get("continued")
                    and (not immediate or (previous.get("context") == proof["context"]
                                          and item["text"] in previous.get("used", ())))
                ]
                result["proof"] = proof
        elif method != "status":
            result.update(self._editor(req))
        result["stamp"] = self.stamp(errors)
        return result

    def stamp(self, errors, written=None):
        digests = {p: digest for p, (_, digest) in self.files.items()}
        # Compare to the initial input only for verified writes in this invocation.
        for name, (before, after) in (written or {}).items():
            if digests.get(name) != after:
                raise ValueError("Eerder gewijzigd bestand opnieuw veranderd: " + name)
            digests[name] = before
        evidence = [self.config, self.environment, [(s.path, s.revision) for s in self.installed],
                    errors, sorted(digests.items())]
        return hashlib.sha256(json.dumps(evidence, sort_keys=True, default=str).encode()).hexdigest()

    def check(self):
        result = self.request({"method": "review"})
        findings = []
        complete = not result["errors"]
        for item in result["items"]:
            finding = {"path": item["file"], "line": item["line"] + 1, "import": item["import"],
                       "kind": "unknown" if "reason" in item else "no_usage_found"}
            if "reason" in item:
                complete = False
                finding["reason"] = item["reason"]
            findings.append(finding)
        return {"schemaVersion": 1, "complete": complete, "findings": findings, "errors": result["errors"]}
