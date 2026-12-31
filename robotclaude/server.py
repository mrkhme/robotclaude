"""One local workspace per process. Only the editor may apply edits."""
import json
import sys

from . import __version__
from .domain import Project

LIMIT = 16 * 1024 * 1024


def send(message):
    line = json.dumps(message, separators=(",", ":")).encode("ascii")
    if len(line) >= LIMIT:
        raise ValueError("response too large")
    sys.stdout.buffer.write(line + b"\n")
    sys.stdout.buffer.flush()


def main():
    send({"protocol": 1, "version": __version__, "id": 0, "revision": 0})
    project = None
    while line := sys.stdin.buffer.readline(LIMIT):
        if not line.endswith(b"\n"):
            return 2
        req = json.loads(line)
        if req["protocol"] != 1:
            return 2
        if project is None:
            project = Project(req["root"], req["excluded"])
        result = project.request(req)
        send({"protocol": 1, "id": req["id"], "revision": req["revision"], "result": result})


if __name__ == "__main__":
    sys.exit(main())
