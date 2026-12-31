import base64
import hashlib
import io
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from markdown_it import MarkdownIt
from robot.api import TestSuite

from robotclaude.domain import Project
from robotclaude.markdown import DEFAULTS, convert, settings

SUITE = """*** Settings ***
Library    Collections
Resource    ../resources/auth.resource
Suite Setup    No Operation
Documentation    Login details
...    continued

*** Variables ***
${VALUE}    café

*** Test Cases ***
Access [x] *ok*
    [Documentation]    Private note
    ...    more text
    [Tags]    login
    ...    second
    [Setup]    No Operation
    [Teardown]    No Operation
    ${values}=    Create List
    Append To List    ${values}    ${VALUE}
    Authenticate
    Local Step

*** Keywords ***
Local Step
    Log    done
"""
PROSE = """# Mijn uitleg
| A | B |
| - | - |
| 1 | 2 |

![plaatje](img.png) [link](url)
<!-- notitie -->
```python
print('café')
```

  ~~~robot
  *** Settings ***
  Library    Collections
  ~~~

*** Test Cases ***
````robotframework
*** Test Cases ***
Test
    Log    ```
````
Einde"""


class MarkdownTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.toml = self.root / "pyproject.toml"

    def md(self, source=SUITE, **opts):
        return convert(self.root, "tests/login.robot", source.encode(), opts).decode()

    def robot(self, source, **opts):
        return convert(self.root, "tests/login.robot.md", source.encode(), opts).decode()

    def test_bytes(self):
        for nl in ("\r\n", "\n"):
            for bom in ("", "\ufeff"):
                for tail in ("", nl):
                    robot = bom + ("# ✓\n" + SUITE.replace("    ", "\t")).rstrip().replace("\n", nl) + tail
                    md = bom + PROSE.replace("\n", nl) + tail
                    self.assertEqual(robot, self.robot(self.md(robot), hideSettings=False))
                    self.assertEqual(md, self.md(self.robot(md), hideSettings=False))
        self.assertIn("    Log    ```", self.robot(PROSE))
        self.assertIn("# | *** Test Cases ***", self.robot(PROSE))

    def test_installed_cli_and_editor(self):
        exe = Path(sys.executable).with_name("robotclaude.exe")
        project = Project(self.root)
        folder = self.root / "tests"
        folder.mkdir()
        self.toml.write_text("[tool.robotclaude.markdown]\nhideSettings = true")

        def snapshot():
            return {p: p.read_bytes() for p in self.root.rglob("*") if p.is_file()}

        def compare(target, success):
            before = snapshot()
            process = subprocess.run([exe, "convert", target], cwd=self.root,
                                     capture_output=True, timeout=10)
            response = project.request({"method": "convert", "target": target})
            self.assertEqual(before, snapshot())
            self.assertEqual(process.returncode, 0 if success else 2, process)
            self.assertEqual(process.stdout, base64.b64decode(response["data"], validate=True))
            if success:
                self.assertEqual(process.stderr, b"")
                self.assertEqual(response["errors"], [])
                self.assertEqual(response["stamp"], hashlib.sha256(process.stdout).hexdigest())
                self.assertEqual(response["sourceHash"], hashlib.sha256(before[self.root / target]).hexdigest())
            else:
                self.assertEqual(process.stdout, b"")
                self.assertEqual(process.stderr.decode().strip(), response["errors"][0]["message"])
            return process.stdout

        name = "tests/login.robot"
        data = b"\xef\xbb\xbf" + SUITE.rstrip().replace("\n", "\r\n").encode()
        (self.root / name).write_bytes(data)
        result = compare(name, True)
        self.assertEqual(result, convert(self.root, name, data, {}))
        opts = {"hideSettings": False}
        other = project.request({"method": "convert", "target": name, "options": opts})
        self.assertNotEqual(result, base64.b64decode(other["data"]))
        self.assertEqual(convert(self.root, name, data, opts), base64.b64decode(other["data"]))
        (self.root / name).unlink()
        md = self.root / (name + ".md")
        md.write_bytes(result)
        self.assertEqual(data, compare(name + ".md", True))
        md.write_bytes(b"```robot\n*** Settings ***")
        compare(name + ".md", False)
        compare("../login.robot", False)
        self.toml.write_text("[tool.robotclaude.markdown]\nhideSettings = 1")
        compare(name + ".md", False)

    def test_edits(self):
        md = self.md().replace("# login", "# Welkom\nEigen tekst").replace("Private note", "Open note")
        robot = self.robot(md)
        self.assertIn("# | Eigen tekst", robot)
        self.assertEqual(self.md(robot), md)
        robot = robot.replace("Log    done", "Log    nieuw")
        for _ in range(3):
            md = self.md(robot)
            self.assertNotIn("# login", md)
            for part in ("# Welkom", "Eigen tekst", "Log    nieuw", "[Documentation]    Open note"):
                self.assertEqual(1, md.count(part))
            self.assertEqual(robot, self.robot(md))
        self.assertIn("````robotframework", self.md(SUITE + "    Log    ```\n"))

    def test_dry_run_and_model(self):
        (self.root / "resources").mkdir()
        (self.root / "resources/auth.resource").write_text(
            "*** Keywords ***\nAuthenticate\n    No Operation\n")
        (self.root / "tests").mkdir()

        def normalized(value):
            if isinstance(value, dict):
                return {k: normalized(v) for k, v in value.items() if k not in ("lineno", "source")}
            if isinstance(value, list):
                return list(map(normalized, value))
            return value

        def model(name, text):
            file = self.root / "tests" / name
            file.write_bytes(text.encode())
            suite = TestSuite.from_file_system(file)
            log = io.StringIO()
            result = suite.run(dryrun=True, output=None, log=None, report=None, stdout=log, stderr=log)
            self.assertEqual(0, result.return_code, log.getvalue())
            self.assertEqual(1, suite.test_count)
            file.unlink()
            return normalized(suite.to_dict())

        expected = model("login.robot", SUITE)
        for opts in ({}, dict.fromkeys(DEFAULTS, True), dict.fromkeys(DEFAULTS, False)):
            md = self.md(**opts)
            self.assertEqual(expected, model("login.robot.md", md))
            self.assertEqual(expected, model("login.robot", self.robot(md.replace("# login", "# klant"))))
        self.assertEqual(model("login.robot.md", PROSE), model("login.robot", self.robot(PROSE)))

    def test_options(self):
        baseline = self.md()
        self.assertEqual(12, len(DEFAULTS))
        for key, default in DEFAULTS.items():
            with self.subTest(key=key):
                opts = {key: not default}
                other = self.md(**opts)
                self.assertNotEqual(other.split("\n", 1)[1], baseline.split("\n", 1)[1])
                self.assertEqual(SUITE, self.robot(other))
                self.toml.write_text(f"[tool.robotclaude.markdown]\n{key} = {str(not default).lower()}")
                self.assertEqual(other, self.md())
                self.assertEqual(baseline, self.md(**{key: default}))
                self.toml.write_text(f"[tool.robotclaude.markdown]\n{key} = 0")
                with self.assertRaisesRegex(ValueError, key):
                    settings(self.root, opts)
                self.toml.unlink()
                with self.assertRaisesRegex(ValueError, key):
                    self.md(**{key: "false"})

    def test_render(self):
        def visible(md):
            return "".join(t.content for t in MarkdownIt().parse(md) if t.type in ("inline", "fence"))

        self.assertNotIn("Library", visible(self.md()))
        self.assertIn("Library", visible(self.md(hideSettings=False)))
        md = self.md(**dict.fromkeys(DEFAULTS, True))
        self.assertIn(r"### Access \[x\] \*ok\*", md)
        self.assertIn("](#rc-", md)
        preview = visible(md)
        self.assertIn("Append To List", preview)
        for hidden in ("Library", "Settings", "Variables", "***", "Tags", "second", "Setup",
                       "Teardown", "Documentation", "Private note", "more text", "Keywords", "done"):
            self.assertNotIn(hidden, preview)
        self.assertNotIn("](#rc-", self.md(generateTableOfContents=True, generateTestHeadings=False,
                                            generateKeywordHeadings=False, generateSectionHeadings=False))

    def test_reject(self):
        cases = [
            (self.md().replace("end 1", "end 9"), "herstelmarkering"),
            (self.md().replace("robotclaude:1", "robotclaude:2"), "herstelmarkering"),
            (PROSE.replace("  ~~~\n", ""), "zonder afsluiting"),
            (PROSE.replace("  ~~~robot", "    ~~~robot"), "Genest"),
            (PROSE.replace("print", "```robot\nprint"), "ander codeblok"),
            ("# Geen suite", "Geen Robot"),
        ]
        for md, reason in cases:
            with self.assertRaisesRegex(ValueError, f"Regel [0-9]+: .*{reason}"):
                self.robot(md)
        with self.assertRaisesRegex(ValueError, "Regel 2: Onveilig HTML"):
            self.md(SUITE.replace("Collections", "-->"))
        with self.assertRaisesRegex(ValueError, "Regel 1: Beschadigde"):
            self.md(self.robot(PROSE).replace("begin 0", "begin 1"))
