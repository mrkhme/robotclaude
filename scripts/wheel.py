"""Build locally with the locked backend. Never consult an index."""
import json
import sys
import os
from pathlib import Path
from zipfile import ZipFile

from flit_core.buildapi import build_wheel

os.environ["SOURCE_DATE_EPOCH"] = "1609459200"
version = json.loads(Path("package.json").read_text(encoding="utf-8"))["version"]
if json.loads(Path("vscode/package.json").read_text(encoding="utf-8"))["version"] != version:
    sys.exit("Extensieversie verschilt")
output = Path("dist").resolve()
os.chdir("python")
output.mkdir(exist_ok=True)
wheel = output / build_wheel(str(output))
if wheel.name != f"robotframework_robotclaude-{version}-py3-none-any.whl":
    sys.exit("Pakketversies verschillen")
with ZipFile(wheel) as archive:
    sources = {p.relative_to("src").as_posix() for p in Path("src/robotclaude").glob("*.py")}
    sources.update("robotclaude/" + name + ".json" for name in ("Browser", "SeleniumLibrary", "RequestsLibrary",
                                                                "DatabaseLibrary", "SSHLibrary"))
    if sources != {p for p in archive.namelist() if ".dist-info/" not in p}:
        sys.exit("Onverwachte wheel-inhoud")
    if f'__version__ = "{version}"' not in archive.read("robotclaude/__init__.py").decode():
        sys.exit("Kernversie verschilt")
print(wheel)
