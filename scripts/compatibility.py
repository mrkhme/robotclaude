"""Probe the local wheel without changing its published requirements."""
import concurrent.futures
import subprocess
import sys
import tempfile
import tomllib
from pathlib import Path

VERSIONS = {
    "7.3.2": "14ef2afa905285cc073df6ce06d0cd3af4a113df6f815532718079e00c98cca4",
    "7.4.2": "6e80f84cdc997bdde2abb6b729ac3531457ecf6d2e41abfb87a541877ab367bf",
    "7.5.1": "a46196098d92a30cb8b68c426d8d9a35b048d7936fc2cd9959b8c5c6f57524c8",
}
project = tomllib.loads(Path("python/pyproject.toml").read_text())["project"]
wheel = Path("dist") / f"robotframework_robotclaude-{project['version']}-py3-none-any.whl"
locked = [line for line in Path("requirements.lock").read_text().splitlines()
          if line.startswith(("markdown-it-py==", "mdurl=="))]


def probe(version):
    with tempfile.TemporaryDirectory(dir=".venv") as folder:
        subprocess.run([sys.executable, "-I", "-m", "venv", folder], check=True)
        python = Path(folder) / "Scripts/python.exe"
        req = Path(folder) / "requirements.txt"
        req.write_text("\n".join(locked + [
            f"robotframework=={version} --hash=sha256:{VERSIONS[version]}"]))
        pip = [python, "-I", "-m", "pip", "--isolated", "--disable-pip-version-check"]
        subprocess.run([*pip, "install", "-q", "--require-hashes", "--only-binary=:all:",
                        "-r", req], check=True)
        subprocess.run([*pip, "install", "-q", "--no-index", "--no-deps", wheel], check=True)
        checks = [
            [*pip, "check"],
            [python, "-I", "-m", "unittest", "discover", "-s", "python/tests"],
            [python.with_name("robotclaude.exe"), "check", "imports", "examples/demo"],
        ]
        passed = True
        for command in checks:
            result = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
            print(version, command[-1], result.returncode, result.stdout.decode(errors="replace"), flush=True)
            passed &= result.returncode == 0
        return passed


with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    sys.exit(0 if all(list(pool.map(probe, VERSIONS))) else 1)
