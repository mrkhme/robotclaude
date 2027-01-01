# RobotClaude in de terminal

Gebruik Windows x64 met Python 3.13. In de [testomgeving](getting-started.md) staat de CLI al klaar. Voor een afzonderlijke installatie open je PowerShell naast Start.cmd en maak je een nieuwe omgeving buiten de demo. Gebruik elders je eigen Python 3.13 in de eerste opdracht.

```powershell
.\python\python.exe -I -m venv .cli
.cli\Scripts\python.exe -I -m pip --isolated install --no-index .\robotframework-7.5.1-py3-none-any.whl .\robotframework_robotclaude-0.20.0-py3-none-any.whl
.cli\Scripts\robotclaude.exe --help
.cli\Scripts\robotclaude.exe check imports .\demo --format json
$LASTEXITCODE
```

Typ robotclaude of robotclaude --help voor dezelfde voorbeelden op stdout. Met --version krijg je de pakketversie. Deze drie opdrachten geven exitcode 0 en lege stderr. Verkeerde argumenten geven uitleg op stderr en exitcode 2.

## In een project-venv

Vanuit de projectmap kun je de lokale wheels met je eigen Python 3.13 installeren. Gebruik een nieuwe omgeving of een bestaande, compatibele testomgeving. Het wheel vereist Robot Framework 7.5.1. Controleer eerst je projectversie. Pas zo nodig het pad aan naar de map van het [geteste pakket](getting-started.md).

```powershell
$p = 'C:\Users\Mark Henneman\RobotClaude-Test\0.20.0-<korte broncommit>'
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install --no-index "$p\robotframework-7.5.1-py3-none-any.whl" "$p\robotframework_robotclaude-0.20.0-py3-none-any.whl"
.\.venv\Scripts\Activate.ps1
Get-Command robotclaude
robotclaude --version
robotclaude status
robotclaude check imports .
```

De opdracht komt uit .venv\Scripts. Activeer na het openen van een nieuwe terminal opnieuw of gebruik rechtstreeks `.\.venv\Scripts\robotclaude.exe`. VS Code blijft de eigen meegeleverde kern gebruiken. RobotClaude installeert niets in deze omgeving.

Maak in een lege testmap een bestand suite.robot met de onderstaande tekst.

```robotframework
*** Settings ***
Library    String

*** Test Cases ***
Example
    No Operation
```

Met `robotclaude fix imports suite.robot --unused --dry-run` zie je de voorgestelde verwijdering. Vervang op een kopie `--dry-run` door `--apply`. Alleen de String-regel verdwijnt. Een actuele RobotCode-melding blijft nodig om een ontbrekende aanroep aan een bron te koppelen. Als een passende kandidaat zo’n melding mist, blokkeert de gezamenlijke opdracht ook de andere wijzigingen voor dat bestand. Kies een gerichte variant om alleen een zelfstandige bewerking te vragen.

## Importcontrole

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

De importcontrole wijzigt geen bestanden. De opslagkeuze van de editor heeft geen invloed op de CLI. Met `# robotclaude.unusedImports.autoRemove: off` direct boven een import vervalt de gebruiksmelding voor die regel in tekst en JSON. Als dit de enige bevinding was en de analyse volledig is, wordt de exitcode 0. Een ontbrekende bron blijft de analyse onvolledig maken.

Vanaf 0.15.0 maakt een ontbrekend statisch pad in een andere suite een geldig relatief pad niet onzeker. Als een aanroep via een bekende bron loopt en die bron zelf een import mist, controleer dan de melding op de kapotte import. Onzekerheid blijft automatische verwijdering blokkeren waar het gebruik onbekend is.

## Bronnen en status

Voer uit in de map van het [voorbeeld](../../examples/demo) met de geïnstalleerde CLI op PATH.

```powershell
robotclaude status
robotclaude catalog tests/demo.robot
robotclaude suggest tests/demo.robot 6 18
robotclaude references "Open Brow"
```

- `status` toont de configuratiebron, beperkingen van de omgeving en de projectstempel `stamp`. Alleen de editor kan melden of de RobotCode-extensie actief is en al diagnoses gaf.
- `catalog BESTAND` toont importeerbare keywords en bronpaden in `items`, redenen voor uitsluiting in `reasons` en aanvullende librarygegevens in `notes`. De demo bevat twee bronnen voor Reset Account.
- `suggest BESTAND REGEL KOLOM` gebruikt de cursor direct na de keywordnaam, vanaf 1 in UTF-16-eenheden. Start Session is op regel 6 al zichtbaar. Daarom ontbreekt het in de voorstellen. Vervang in een kopie die regel door vier spaties en `Reset Acc`. Sla op en gebruik `robotclaude suggest tests/demo.robot 6 14` voor twee alternatieven. Elk `edit` bevat de invoegtekst en een UTF-16-offset vanaf 0. `call.start` en `call.end` zijn kolommen vanaf 0 met het einde exclusief.
- `references [PREFIX]` zoekt in de meegeleverde offline keywordlijsten. Zonder prefix verschijnen alle namen. Open Brow levert Browser en SeleniumLibrary. `hits` vermeldt herkomst, pakket, versie en lokale beschikbaarheid. Een referentie bewijst geen installatie.

Voeg desgewenst `--root MAP` toe voor een andere projectmap. BESTAND is relatief aan die map. Gebruik `--interpreter PAD` met een absoluut pad voor dezelfde omgevingsmetadata als in de editor. Zonder die optie geldt de Python-omgeving van de CLI. De gekozen interpreter start niet. De CLI gebruikt voor projectinstellingen `pyproject.toml`. Een overschrijving via VS Code geldt alleen in de editor.

Alle vier geven JSON op stdout en wijzigen niets. Exitcode 0 geldt ook bij nul treffers. Bekijk `notes` en `reasons` voor beperkingen. Bij gedeeltelijke analyse staan de fouten in `errors` of `issues` en is de exitcode 2. Bij een onbruikbaar doel of foutieve argumenten verschijnt de fout op stderr met exitcode 2.

## Projectgraaf

    robotclaude graph .
    robotclaude graph . --usage --level folders
    robotclaude graph . --dependencies tests/demo.robot --format json
    robotclaude graph . --dependencies tests/shopping --level keywords --depth 2 --format mmd

Gebruik het laatste voorbeeld in een project met suites onder tests/shopping. Geef na --dependencies een of meer projectrelatieve bestanden, mappen (inclusief submappen) of library-ID’s zoals lib:Collections. Zonder selectie geldt het project. Vanaf 0.20.0 vervalt --impact. Alleen de voorwaartse richting blijft beschikbaar.

Kies met --level folders, files (standaard) of keywords. --depth -1 volgt alle imports, 0 blijft binnen de selectie en 1, 2 of 3 begrenst het aantal stappen. Gebruik --no-group-by-folder voor losse bestanden, --exclude-library Collections en --exclude-resource "shared/**/*.resource" voor herhaalbare filters en --max-keywords-per-edge 2 voor maximaal twee namen per pijl (standaard vijf). --usage toont gebruiksmarkeringen. Gebruik --interpreter met een absoluut pad voor aanvullende pakketmetadata. De opdracht start deze interpreter niet.

Kies --format markdown (standaard), mmd voor zelfstandige Mermaid of json voor nodes, edges, suites en errors. Alleen JSON bevat regelnummers, vanaf nul bij bestandsrelaties. De CLI schrijft naar stdout. Alleen met shellomleiding bewaar je de uitvoer. Analysefouten verschijnen op stderr of in JSON. Exitcode 0 betekent een volledige analyse, ook bij cycli. Exitcode 2 betekent een onvolledige analyse of verkeerde invoer. Een ongeldige selectie geeft alleen een fout op stderr.

## Importvoorstellen en schrijven

Zie de [proef met RobotCode](../research/robotcode-overlap.md). Werk vanuit de hoofdmap. Geef één of meer projectrelatieve .robot- of .resource-paden op. De opdracht start geen analyzer die libraries kan laden. Voor een ontbrekende aanroep of een onbekend pad met andere bestandsnaam is een actuele publieke RobotCode-diagnose vereist. De CLI kan die niet zelf veilig verzamelen. Zonder die invoer blijven het verplaatsen van een aantoonbaar unieke gelijknamige resource en afzonderlijke verwijdering bruikbaar.

Bij overdracht van publieke diagnoses gebruikt de aanroeper voor dezelfde opgeslagen toestand en interpreter de `stamp` van `robotclaude status`. Het onderstaande JSON-voorbeeld hoort bij het bestand `suite.robot` met achtereenvolgens de regels `*** Test Cases ***`, `Case` en vier spaties gevolgd door `First`. Een bereik bevat beginregel, beginkolom, eindregel en eindkolom, vanaf nul in UTF-16. Het einde valt buiten de selectie. Selecteer alleen de codes `KeywordNotFound` en `ResourceNotFound` uit bron `robotcode`. De aanroeper moet de herkomst en actualiteit bij het verzamelen zelf bewaken. Een stempel controleert latere wijzigingen, geen authenticiteit.

```json
{
  "stamp": "<stamp uit status bij het verzamelen>",
  "files": {
    "suite.robot": [
      {"source":"robotcode","code":"KeywordNotFound","range":[2,4,2,9]}
    ]
  }
}
```

Gebruik voor dit voorbeeld een resource a.resource met de definitie First en de stap No Operation. Bewaar deze gegevens bijvoorbeeld als `diagnostics.json` in de projectmap. De [hostproef](../../integration-tests/host/repair.cjs) leest de openbare VS Code-diagnoses van RobotCode, gebruikt een tijdelijke kopie van de opgeslagen invoer en vergelijkt de CLI-uitvoer met de daadwerkelijke editorbewerking.

```powershell
robotclaude fix imports suite.robot --diagnostics diagnostics.json
robotclaude fix imports suite.robot --diagnostics diagnostics.json --line 3 --choose "First=a.resource" --dry-run
robotclaude fix imports suite.robot --diagnostics diagnostics.json --line 3 --choose "First=a.resource" --apply
```

- Zonder `--line` beoordeelt Python de ontbrekende aanroepen samen. Kies bij ambiguïteit per keyword een getoond projectpad of een librarynaam via `--choose`. Onopgeloste bronkeuzes blokkeren schrijven. Bij ontbrekende definities kan de batch onafhankelijke imports voorstellen. Controleer ook de redenen in `groups`.
- Gebruik bij een kapot pad bijvoorbeeld `--replace "2=Resource:resources/authentication.resource"` met het getoonde `options[].id`. Herhaal deze optie voor meerdere bronnen of regels. Bij CLI-argumenten beginnen regelnummers bij één.
- `robotclaude fix imports suite.robot --remove 2` gebruikt alleen de importcontrole. Een gebruikte, onzekere, uitgezonderde of voortgezette import blijft staan. Afzonderlijke verwijdering kan gevolgen hebben voor initialisatie en gebruikers buiten de projectmap.
- `--interpreter` bepaalt de lokale metadata zoals bij `status`. Gebruik desgewenst `--stamp` met de eerder getoonde `proposal.stamp`, bijvoorbeeld voor verwijdering. Met `--diagnostics` is de stempelcontrole al verplicht.
- Standaard en met `--dry-run` volgt alleen JSON op stdout. `files` bevat per doel `path`, `applied` en waar beschikbaar `proposal` of `error`. Exit 0 staat voor een voorstel of geslaagde toepassing per doel, 1 voor een ontbrekend veilig voorstel of vereiste keuze en 2 voor invoer-, actualiteits- of schrijffouten. Argumentfouten verschijnen op stderr.
- Alleen `--apply` schrijft. Voor elk opgegeven doel volgt vóór de atomaire vervanging een nieuwe analyse van de huidige schijfinhoud. De stempelcontrole accepteert eerdere eigen bewerkingen binnen de opdracht uitsluitend als de geschreven bytes nog kloppen en het voorstel voor het volgende bestand gelijk blijft. Een fout draait eerdere successen niet terug. Tussen de laatste controle en de vervanging blijft een kort racevenster met externe schrijvers.

## Vier herstelvarianten vanaf 0.19.0

Gebruik vanuit de projectmap de eerder beschreven actuele meldingen. Bekijk eerst het voorstel en herhaal de gekozen opdracht met `--apply` op een kopie.

```powershell
robotclaude fix imports suite.robot --diagnostics diagnostics.json --missing
robotclaude fix imports suite.robot --diagnostics diagnostics.json --broken
robotclaude fix imports suite.robot --unused
robotclaude fix imports suite.robot --diagnostics diagnostics.json
```

Missing herstelt paden en vult aan. Broken corrigeert alleen kapotte regels en kan verdwenen bronnen verwijderen. Unused ruimt alleen bewezen ongebruikte geldige imports op. Zonder filter combineert All die fasen. Controleer daarom bij bestaande scripts of je `--missing` wilt meegeven. Bij een conflict vermeldt `groups[].reason` de botsende naam en paden. Herzie de keuze of gebruik `--choose "Login="` om over te slaan. Met `--replace "2="` blijft de kapotte regel beschermd.
