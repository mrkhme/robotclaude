# Imports controleren in de terminal

Gebruik Windows x64 met Python 3.13. In de [testomgeving](getting-started.md) staat de CLI al klaar. Voor een afzonderlijke installatie open je PowerShell naast Start.cmd en maak je een nieuwe omgeving buiten de demo. Gebruik elders je eigen Python 3.13 in de eerste opdracht.

```powershell
.\python\python.exe -I -m venv .cli
.cli\Scripts\python.exe -I -m pip --isolated install --no-index --no-deps .\robotframework_robotclaude-0.9.0-py3-none-any.whl
.cli\Scripts\robotclaude.exe --help
.cli\Scripts\robotclaude.exe check imports .\demo --format json
$LASTEXITCODE
```

Met de omgeving op PATH gebruik je vanuit de projectmap `robotclaude check imports .` voor tekst met pad en regelnummer. Vanaf 0.11.0 gebruikt de CLI de standaardcatalogus en metadata bij zijn eigen interpreter. Gebruik dezelfde omgeving als RobotCode om te vergelijken. Expliciete [bronnen](configuration.md) komen uit pyproject.toml. De controle leest opgeslagen bestanden zonder projectcode te laden. Voor onbekende keywords, foutieve argumenten en dubbele imports gebruik je RobotCode.

| Exitcode | Betekenis |
| --- | --- |
| 0 | Volledige controle zonder bevindingen |
| 1 | Geen gebruik gevonden voor minstens één import. Controleer ook initialisatie en gebruik buiten deze map. |
| 2 | Onzeker gebruik of onvolledige controle, ook als er daarnaast bevindingen zijn. Bekijk de redenen en herstel ontbrekende bronnen of configuratie. |

De controle volgt lokale statische resources en geconfigureerde libraries. Dynamische namen, onbekende bronnen en Robot Markdown beperken de dekking. Omgevingen, bouwmappen en gekoppelde bronnen worden niet doorzocht. [CI en schema](../developer/testing.md#cli-in-ci).

## Eén suite omzetten vanaf 0.9.0

Voer in de map van het [voorbeeld](robot-markdown.md) met de geïnstalleerde CLI op PATH `robotclaude convert tests/login.robot` uit. Na wisselen in de editor werkt `robotclaude convert tests/login.robot.md` voor de omgekeerde richting. Gebruik een relatief pad in de projectmap. De opdracht leest de opgeslagen suite en [projectvoorkeuren](configuration.md#markdown-vanaf-090). Expliciete editorvoorkeuren gelden alleen in VS Code.

Bij succes verschijnen de exacte doelbytes op stdout en is de exitcode 0. Bij een fout blijft stdout leeg, verschijnt de reden op stderr en is de exitcode 2. Beide opdrachten laten de bestanden intact. Vermijd omleiding naar de bron of een tweede uitvoerbare suite in het project.

## Uitzondering per import

De CLI leest alleen. De opslagkeuze van de editor heeft geen invloed op de CLI. Met `# robotclaude.unusedImports.autoRemove: off` direct boven een import vervalt de gebruiksmelding voor die regel in tekst en JSON. Als dit de enige bevinding was en de analyse volledig is, wordt de exitcode 0. Een ontbrekende bron blijft de analyse onvolledig maken.

Vanaf 0.15.0 maakt een ontbrekend statisch pad in een andere suite een geldig relatief pad niet onzeker. Als een aanroep via een bekende bron loopt en die bron zelf een import mist, controleer dan de melding op de kapotte import. Onzekerheid blijft automatische verwijdering blokkeren waar het gebruik onbekend is.
