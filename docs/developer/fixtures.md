# Robot-fixtures

Open [examples/demo](../../examples/demo) als werkmap. De suite
[demo.robot](../../examples/demo/tests/demo.robot) importeert `session.resource`.
Daardoor zijn zowel `Start Session` als `Check Connection` uit de indirect
geïmporteerde `indirect.resource` beschikbaar. De lijst `${items}` begint leeg.

Voer na de setup vanuit de projectroot `npm run test:robot` uit. Het script
gebruikt de Python-interpreter in `.venv` en voert negen dry-runs uit in een
tijdelijke map buiten het voorbeeldproject. De basis moet slagen. Voor elk van
de volgende vier gevallen moet Robot Framework eerst het ontbrekende keyword
melden (exitcode 1) en na de aangegeven import slagen (exitcode 0).

| Aanroep onder Create List | Toe te voegen import |
| --- | --- |
| `Log In As Customer` | `Resource    ../resources/auth.resource` |
| `Append To List    ${items}    apple` | `Library    Collections` |
| `Reset Account` | `Resource    ../resources/auth.resource` |
| `Reset Account` | `Resource    ../resources/admin.resource` |

Verwacht vier regels met OK. Bij een afwijkende uitkomst staan de Robot-meldingen
in de testuitvoer. Controleer eerst of je de beginsuite en resources lokaal hebt
gewijzigd. Verplaats eigen experimenten naar een kopie.

De test vergelijkt ook [Collections.json](../../examples/demo/Collections.json)
met de geïnstalleerde standaardlibrary. `node scripts/robot.cjs --catalog`
vernieuwt deze fixture na een bewuste upgrade via `robot.libdoc --specdocformat RAW`.
De fixture bewaart naam, type, scope, versies, initialisatiegegevens, keywordnamen
en tags. De volledige uitvoer bevat ook lokale bronpaden en blijft tijdelijk.
Controleer de diff voordat je een gewijzigde catalogus opneemt.
