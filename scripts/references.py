"""Development only. Generate name indexes from pinned wheels, never import them."""
import ast
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile


WHEELS = {
    "Browser": ("robotframework_browser-19.3.1-py3-none-any.whl",
                "ab797e9068d98dafd2d338a599148b9e9630d0d05fef6367022bb5d255d5f2c0"),
    "SeleniumLibrary": ("robotframework_seleniumlibrary-6.7.1-py2.py3-none-any.whl",
                        "88f02ec8e8a3be8bf415386bb248bbe6ca547e99a05f35d7e7b4026f8297439f"),
    "RequestsLibrary": ("robotframework_requests-0.9.7-py3-none-any.whl",
                        "96315066318778cbcf5523cdb6175f5a0b8fec33275030a20dade3a3d98aeca2"),
}


def public(data):
    for cls in ast.parse(data).body:
        if not isinstance(cls, ast.ClassDef):
            continue
        for method in cls.body:
            if not isinstance(method, (ast.FunctionDef, ast.AsyncFunctionDef)):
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


for module, (filename, digest) in WHEELS.items():
    path = Path(".tools") / filename
    if sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(filename)
    with ZipFile(path) as archive:
        package, version = filename.split("-")[:2]
        prefix = module + ("/" if module == "RequestsLibrary" else "/keywords/")
        files = [f for f in archive.namelist() if f.startswith(prefix) and f.endswith(".py")]
        names = sorted({name for f in files for name in public(archive.read(f))})
        license_file, = [f for f in archive.namelist() if ".dist-info/LICENSE" in f]
        data = dict(module=module, package=package.replace("_", "-"), version=version, wheel=digest,
                    names=names, license=archive.read(license_file).decode("utf8"))
        raw = (json.dumps(data, ensure_ascii=False, indent=2)+"\n").encode("utf8")
        (Path("robotclaude") / (module+".json")).write_bytes(raw)
        print(module, version, len(names), sha256(raw).hexdigest())
