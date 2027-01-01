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

De test vergelijkt ook [Collections.json](../../integration-tests/fixtures/Collections.json)
met de geïnstalleerde standaardlibrary. `node scripts/robot.cjs --catalog`
vernieuwt deze fixture na een bewuste upgrade via `robot.libdoc --specdocformat RAW`.
De fixture bewaart naam, type, scope, versies, initialisatiegegevens, keywordnamen
en tags. De volledige uitvoer bevat ook lokale bronpaden en blijft tijdelijk.
Controleer de diff voordat je een gewijzigde catalogus opneemt.

## Kandidaten in de gedeelde kern

Gebruik vanuit de projectroot de geïnstalleerde ontwikkelversie van het [wheel](python.md). Deze proef geeft de catalogusaanvraag van de editor rechtstreeks aan de kern. De CLI controleert daarna het gebruik van imports in de opgeslagen demo.

```powershell
@'
from robotclaude.domain import Project

project = Project("examples/demo")
result = project.request({
    "method": "catalog",
    "target": "tests/demo.robot",
    "libraries": [{"name": "Collections", "libdoc": "Collections.json"}],
})
assert not result["errors"]
for item in result["items"]:
    if item["name"] in {"Append To List", "Log In As Customer", "Reset Account",
                        "Start Session", "Check Connection"}:
        print(item["name"], item["path"])
'@ | .venv/Scripts/python.exe -I -
.venv/Scripts/robotclaude.exe check imports examples/demo --format json
```

Verwacht voor deze selectie vier regels in volgorde.

```text
Append To List Collections
Log In As Customer resources/auth.resource
Reset Account resources/admin.resource
Reset Account resources/auth.resource
```

Start Session en Check Connection zijn al bereikbaar en ontbreken in deze lijst. De CLI geeft schema 1, `complete: true`, lege lijsten voor bevindingen en fouten en exitcode 0. Test via `npm run test:python` ook cycli, verborgen definities, een hernoemde bron in een buffer en het intrekken van die buffer. Zie [test_domain_catalog.py](../../python/tests/test_domain_catalog.py) en [test_domain.py](../../python/tests/test_domain.py).
