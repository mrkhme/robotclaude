# Importherstel vanuit Python

De opdracht `robotclaude fix imports` werkt op opgeslagen bestanden relatief aan de huidige projectmap. Dezelfde `Project.request` verwerkt een losse import (`fix`), meerdere ontbrekende aanroepen (`batch`), gewijzigde paden (`repair`) en de beoordeling van één te verwijderen regel (`review`). Python bepaalt of de batch direct een verplaatst bestand herstelt of bronkeuzes voor ontbrekende paden nodig heeft. Ook bij een gecombineerde keuze bepaalt Python de volgorde van Resource en Library.

## Invoer uit RobotCode

Zie de [proef met RobotCode](robotcode-overlap.md). De opdracht start geen analyzer die libraries kan laden. Voor een ontbrekende aanroep of een onbekend pad met andere bestandsnaam is een actuele publieke RobotCode-diagnose vereist. De CLI kan die niet zelf veilig verzamelen. Zonder die invoer blijven het verplaatsen van een aantoonbaar unieke gelijknamige resource en afzonderlijke verwijdering bruikbaar.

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

Bewaar deze gegevens bijvoorbeeld als `diagnostics.json` in de projectmap. De [hostproef](../../integration-tests/host/repair.cjs) leest de openbare VS Code-diagnoses van RobotCode, gebruikt een tijdelijke kopie van de opgeslagen invoer en vergelijkt de CLI-uitvoer met de daadwerkelijke editorbewerking.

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

## Testverdeling

De bronproef met `PYTHONPATH=python/src` en de publieke CLI leverde 26 geslaagde Python-tests op in de modules `test_fix_cli`, `test_domain_edits`, `test_domain_batch` en `test_repair`. Vijf clienttests slaagden via Vitest voor `fixes`, `fixAll` en `selectImports`. De bestaande editorcontroles zijn behouden. De gezamenlijke hostresultaten staan bij de [productproef](python-product.md).

| Eerder scenario | Python en CLI | Overblijvende editorcontrole |
| --- | --- | --- |
| `fixes.test.ts` en host `fixes.cjs` voor suite, resource, Collections, dubbele en onbekende naam | `test_domain_edits.CellTests` controleert exacte bereiken, argumenten, templates en afwijkende syntax. `EditTests` controleert label, offset, opmaak en invoeging. `test_fix_cli.test_quick_fix_and_batch_choices` en `test_missing_wrong_and_stale_diagnostics` behandelen keuze en veroudering. | Lokale selector, rechten, actuele diagnose, versie, revisie, RobotCode-acties, weigering, focus en Undo. |
| `fixAll.test.ts` en host `fixAll.cjs` bij volledig, gedeeltelijk en verlopen herstel | `test_domain_batch` behandelt indirecte import, dubbele bron, beschermde aanroep, onzekere groep, BOM, CRLF en verdwijnende bron. `test_fix_cli` controleert standaardvoorstel, dry-run, schrijven, meerdere doelen en schrijffouten. | Menu, palet, actieve editor, gewijzigde diagnose, opslag en Undo. |
| `selectImports.test.ts` bij 0, 18 en 20 treffers, Escape en Terug | `test_uncertain_groups_isolated` en `test_choices_and_side_effects` toetsen gedeeltelijke dekking en bronconflicten. De gemockte groepen blijven invoer voor de interactietests. | Quick Pick verschijnt alleen bij meer dan één kandidaat. Escape, Terug en het aantal vragen blijven clientgedrag. |
| Host `repair.cjs` voor suite, resource en splitsing | `test_repair` behandelt vier namen, indirecte dekking, conflicten, onveilige bronnen, verplaatsing en cycli. `test_fix_cli` toetst padherstel met commentaar en CRLF, bronvolgorde en een absoluut pad. | Actuele publieke melding, gekozen pad, annuleren, gewijzigde buffer en één Undo. |
| Host `usage.cjs` voor afzonderlijke verwijdering | `test_removal` bewaakt uitzonderingen, ketens en onzekerheid. `test_fix_cli` toetst geweigerd gebruik, succesvolle verwijdering, dubbele doelen en verlopen invoer. | Instelling, actieve regel, gebruikerskeuze en herstel in de buffer. |

Reproduceer de pakketproef met `npm run wheel`, `npm run test:python`, `npm run test:unit` en `npm run test:integration` vanuit de hoofdmap. De CLI-tests starten de geïnstalleerde module met Python in geïsoleerde modus en gebruiken tijdelijke projecten.
