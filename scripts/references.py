"""Development only. Generate name indexes from pinned archives, never import them."""
import ast
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile
import tarfile


ARCHIVES = {
    "DatabaseLibrary": ("robotframework_databaselibrary-2.6.0-py3-none-any.whl",
                        "43c3527e15d1aa827211a35e8fe59f2ae4883551ed30f1dd7aed07ea0b32aa5f"),
    "SSHLibrary": ("robotframework-sshlibrary-3.8.0.tar.gz",
                   "aedf8a02bcb7344404cf8575d0ada25d6c7dc2fcb65de2113c4e07c63d2446c2"),
    "Browser": ("robotframework_browser-19.3.1-py3-none-any.whl",
                "ab797e9068d98dafd2d338a599148b9e9630d0d05fef6367022bb5d255d5f2c0"),
    "SeleniumLibrary": ("robotframework_seleniumlibrary-6.7.1-py2.py3-none-any.whl",
                        "88f02ec8e8a3be8bf415386bb248bbe6ca547e99a05f35d7e7b4026f8297439f"),
    "RequestsLibrary": ("robotframework_requests-0.9.7-py3-none-any.whl",
                        "96315066318778cbcf5523cdb6175f5a0b8fec33275030a20dade3a3d98aeca2"),
}


# These distributions expose ordinary public methods without @keyword.
STATIC_CLASSES = {
    "DatabaseLibrary": {"ConnectionManager", "Query", "Assertion"},
    "SSHLibrary": {"SSHLibrary"},
}


def public(data, module):
    for cls in ast.parse(data).body:
        if not isinstance(cls, ast.ClassDef):
            continue
        for method in cls.body:
            if not isinstance(method, (ast.FunctionDef, ast.AsyncFunctionDef)):
                continue
            if module in STATIC_CLASSES:
                if (cls.name in STATIC_CLASSES[module] and not method.name.startswith("_")
                        and not any(ast.unparse(d) == "property" for d in method.decorator_list)):
                    yield method.name.replace("_", " ").title()
                continue
            for decorator in method.decorator_list:
                call = isinstance(decorator, ast.Call)
                if ast.unparse(decorator.func if call else decorator) not in ("keyword", "keyword_deco"):
                    continue
                name = method.name.strip("_").replace("_", " ").title()
                if call and decorator.args:
                    name = ast.literal_eval(decorator.args[0])
                elif call:
                    for arg in decorator.keywords:
                        if arg.arg == "name":
                            name = ast.literal_eval(arg.value)
                yield name


for module, (filename, digest) in ARCHIVES.items():
    path = Path(".tools") / filename
    if sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(filename)
    if path.suffix == ".whl":
        with ZipFile(path) as archive:
            package, version = filename.split("-")[:2]
            prefix = module + ("/" if module in ("RequestsLibrary", "DatabaseLibrary") else "/keywords/")
            files = [f for f in archive.namelist() if f.startswith(prefix) and f.endswith(".py")]
            names = sorted({name for f in files for name in public(archive.read(f), module)})
            license_file, = [f for f in archive.namelist() if ".dist-info/" in f and Path(f).name.startswith("LICENSE")]
            license_text = archive.read(license_file).decode("utf8")
    else:
        folder = filename.removesuffix(".tar.gz")
        package, version = folder.rsplit("-", 1)
        with tarfile.open(path) as archive:
            source = archive.extractfile(folder + "/src/SSHLibrary/library.py").read()
            names = sorted(public(source, module))
            license_text = archive.extractfile(folder + "/LICENSE.txt").read().decode("utf8")
    data = dict(module=module, package=package.replace("_", "-"), version=version,
                **{"wheel" if path.suffix == ".whl" else "sdist": digest}, names=names, license=license_text)
    raw = (json.dumps(data, ensure_ascii=False, indent=2)+"\n").encode("utf8")
    (Path("python/src/robotclaude") / (module+".json")).write_bytes(raw)
    print(module, version, len(names), sha256(raw).hexdigest())
