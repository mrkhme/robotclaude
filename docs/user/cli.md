# Imports controleren in de terminal

Gebruik Windows x64 met Python 3.13. In de [testomgeving](getting-started.md) staat de CLI al klaar. Voor een andere installatie open je PowerShell in de map met het gecontroleerde wheel en maak je een eigen lege omgeving buiten je project.

```powershell
py -3.13 -m venv .cli
.cli\Scripts\python.exe -I -m pip --isolated install --no-index --no-deps .\robotframework_robotclaude-0.8.0-py3-none-any.whl
.cli\Scripts\robotclaude.exe --help
.cli\Scripts\robotclaude.exe check imports .\demo --format json
$LASTEXITCODE
```

Met de omgeving op PATH gebruik je vanuit de projectmap `robotclaude check imports .` voor tekst met pad en regelnummer. De [catalogus](configuration.md) komt uit pyproject.toml in die map. De controle leest opgeslagen bestanden zonder projectcode te laden. Voor onbekende keywords, foutieve argumenten en dubbele imports gebruik je RobotCode.

| Exitcode | Betekenis |
| --- | --- |
| 0 | Volledige controle zonder bevindingen |
| 1 | Geen gebruik gevonden voor minstens één import. Controleer ook initialisatie en gebruik buiten deze map. |
| 2 | Onzeker gebruik of onvolledige controle, ook als er daarnaast bevindingen zijn. Bekijk de redenen en herstel ontbrekende bronnen of configuratie. |

De controle volgt lokale statische resources en geconfigureerde libraries. Dynamische namen, onbekende bronnen en Robot Markdown beperken de dekking. Omgevingen, bouwmappen en gekoppelde bronnen worden niet doorzocht. [CI en schema](../developer/testing.md#cli-in-ci).
