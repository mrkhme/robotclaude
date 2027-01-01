# Controles
Draai na setup `npm run verify`. Verwacht wheelbouw, tests van het geïnstalleerde Python-pakket, inrichting van de ontwikkelruntime, typecheck, lint, formatcontrole, build, Vitest, [Robot-proeven](fixtures.md) en Mocha in een aparte Extension Host. Herhaal een fout met `npm run test:unit`, `npm run test:robot` of `npm run test:integration`. De laatste gebruikt vscode/dist/extension.js. Controleer bij versieverschillen het getoonde extensiepad en voer doctor uit. Gebruik npm run format voor opmaak. De tests vereisen na setup geen downloads.

## Ctrl+.
Draai npm run test:unit -- fixes voor een vervallen diagnose, alleen-lezen en afwijzing. Controleer na de build met npm run test:integration de Quick Fix-suite. Deze gebruikt de publieke actielijst en voert de gekozen opdracht uit. Vergelijk de hele tekst na acceptatie en Undo, controleer de schijfversie en draai de uitkomst in een tijdelijke Robot-kopie. De resourceproef gebruikt een bovenliggende suite. Een gewijzigde aanroep moet ongewijzigd blijven bij uitvoering van de oude actie.

## Aanvullen in de editor

Voer na de build `$env:MATRIX='1'; npm run test:integration; Remove-Item Env:MATRIX` uit. De geïsoleerde host controleert suggesties vóór een diagnose, automatische suggesties, Ctrl+Space, Escape, selectie en één Undo. Resource en library worden met en zonder bestaande Settings getest; de hele tekst, RobotCode-heranalyse en een Robot-dry-run worden gecontroleerd. De raceproef controleert een tijdig gesloten lijst of een volledige bewerking met Undo wanneer de resource direct vóór acceptatie wordt verwijderd.

Houd het geïsoleerde testvenster tijdens deze proeven op de voorgrond; de focuscontroles falen wanneer het venster niet actief is. Ook bij proeven die geen wijziging verwachten wordt de focus vóór en na acceptatie gecontroleerd, zodat een niet-uitgevoerde opdracht geen vals positief resultaat geeft. Bij een mislukte Quick Fix-Undo schrijft de test `UNDO DIAGNOSTIEK` met documentversie, actieve editor, vensterfocus en eventuele documentevents. De test faalt ook wanneer een wijziging pas later zichtbaar wordt; herstel of verklaar de oorzaak voordat je vrijgeeft. Zie [meetbewijs](../research/robotcode-compatibility.md#aanvaard-risico-verwijderde-bron).

Gebruik na 0.5.0 ook de regressietest met npm run test:unit -- completion-provider. Die simuleert het verlengen van de prefix en een wijziging in Settings. Alleen de tweede bewerking mag de lijst sluiten. Vergelijk in het hostlog AUTO FOCUS en UNDO FOCUS vóór en na iedere opdracht. Verlies van focus maakt een run ongeschikt als vrijgavebewijs.

## Importcontrole

Voer `npm run test:python` uit voor het bereik van gedeelde resources, libraries en onzekere syntax. Na de build draait `npm run test:integration -- -g Importcontrole` de proef uit integration-tests/host/usage.cjs in een tijdelijke demokopie. Houd focus op de host. Controleer het verschil tussen de eigen ImportUnused en ImportUnknown, het overzicht, intrekken van de instelling, gewijzigde bron vóór uitvoering, de volledige CRLF-tekst, dry-run en één Undo. Dezelfde proef zit in de pakketmatrix.

De scan volgt de uitsluitingen uit python/src/robotclaude/domain.py, combineert onopgeslagen buffers met lokale bestanden en leest de geconfigureerde Libdoc opnieuw vóór toepassing. Bij wijzigingen vervalt de vorige generatie. Een bestandssysteemwijziging tussen laatste controle en editorbewerking is niet atomair uit te sluiten. Zie [besluit](../decisions/ADR-003-importcontrole.md) en [proef](../research/import-usage.md).

## Prestatieproef met geïnstalleerde extensies

Gebruik op Windows na setup een geïsoleerde testversie met geïnstalleerde VSIX en RobotCode. Sluit andere testhosts, houd focus op het testvenster en voer vanuit de projectroot tweemaal uit.

```powershell
node scripts/benchmark.cjs "$env:USERPROFILE\RobotClaude-Test\0.7.0-dcf4f9c"
```

Vervang voor de kandidaat het laatste pad door de nieuwe testmap. Het script maakt zelf een nieuw meetprofiel in de tijdelijke map, kopieert de geïnstalleerde extensies, gebruikersinstellingen en eventuele beheerde kern uit het testprofiel en schakelt importcontrole en Collections in de kopie in. Geef uitsluitend een vertrouwd testprofiel op. Het script opent na elkaar twee nieuwe VS Code-processen. Het gebruikt de vier demo-resources en Collections.json. De grote map voegt 200 resources toe met elk twintig unieke keywords.

Controleer beide regels `BENCH` en de bestanden `small/results.json` en `large/results.json` onder het afgedrukte pad. `coldMs` loopt vanaf de eerste suite in de nieuwe host tot de twee RobotCode-diagnoses en het eerste bruikbare resourcevoorstel. Een route geeft eerst de afzonderlijke eerste aanvraag en daarna mediaan, p95 (29e waarneming in gesorteerde volgorde) en maximum van dertig warme aanvragen in milliseconden. `fix2` en `complete2` meten de publieke lijst met de juiste resource, `fix3` en `complete3` de lijst met Collections. `batch` loopt van Fix All tot de directe bewerking. Na elke meting wacht de proef op RobotCode en herstelt de tekst met Undo. `review` loopt vanaf een wisselende bufferwijziging tot de waarschuwing op de juiste regel, inclusief de wachttijd van de editor. Voor de diagnose controleert de proef om de 10 ms. Een ontbrekend antwoord, een aanvraag van 10 seconden of een ontbrekend resultaat doet de proef falen.

Vergelijk met de [nulmeting en grenzen](../research/performance.md). Draai bij een regressie de vorige combinatie via de eigen `Start.cmd` en onderzoek de mislukte route voordat je omschakelt. Het script verandert de bronprofielen niet. Het meetprofiel met de resultaten blijft tijdelijk bewaard.

## CLI in CI

Gebruik na setup `.venv\Scripts\robotclaude.exe check imports examples/demo --format json`. Lees eerst $LASTEXITCODE en stop bij 2 wegens onvolledige controle of bij 1 wegens een bevinding. Een geslaagde proef geeft `{"complete":true,"errors":[],"findings":[],"schemaVersion":1}`. Lees bij schema 1 per finding path (relatief met /), line (vanaf 1), import, kind (no_usage_found of unknown) en bij unknown reason. Errors bevatten code, path en message. Sorteervolgorde is pad en regel. Parse alleen stdout. Zie [CLI-proeven](../../python/tests/test_cli.py) voor bytevergelijking, Unicode, exitcodes en onveranderde bestanden.

### Vergelijking met de editor

Draai na verify in PowerShell `$env:PARITY='1'`, `npm run test:integration` en `Remove-Item Env:PARITY`. De [hostproef](../../integration-tests/host/parity.cjs) zet de gedeelde catalogus in een verse demokopie, overschrijft die in VS Code met Fixture.Collections en herstelt de projectwaarde. Bij een onopgeslagen ongebruikte import is alleen de editorwaarschuwing zichtbaar. Na opslaan geeft de CLI exit 1 op dezelfde regel. Undo en opslaan herstellen de originele bytes en exit 0. Herhaal met RC_PROFILE en PACKAGED uit de [pakketprocedure](releasing.md).

## Opslagproef

Draai na de build `npm run test:integration -- --grep "Automatisch opruimen"`. De suite in integration-tests/host/automatic.cjs draait via usage.cjs vóór de fixtures met onvolledige importgrafen. Ze vergelijkt buffer en schijf bij handmatige opslag, vertraging en focusverlies, controleert CRLF, uitzondering en Undo en herstelt de werkruimte-instellingen. De unittests simuleren mapwissels en trage antwoorden. De Python-tests vergelijken CLI, diagram en editorbewijs. De hostproef “offline Browser” accepteert New Browser met Ctrl+Space, wist de enige stap en controleert de volledige buffer na opruimen en Undo.

Test in 0.15.0 met `npm run test:integration -- --grep "Referenties|Importcontrole|Automatisch opruimen|Fix All|splitsing"`. De geïnstalleerde demo controleert Collections zonder projectconfiguratie. Alleen de tijdelijke testfixtures en prestatieproef gebruiken de expliciete Libdoc. De normale completionproef accepteert New Browser en controleert de Library-regel en Undo zonder installatie.

## Productgrenzen vanaf 0.18.0

Draai na npm run setup en npm run wheel de Python-tests met npm run test:python. Alleen de tests van de Markdown-uitvoer gebruiken markdown-it-py en mdurl uit de ontwikkellock. Die pakketten zijn geen installatievereiste voor de CLI. Ze gebruiken het geïnstalleerde wheel, tijdelijke projecten met CRLF en Unicode en de gedeelde voorbeelden. test_source_cli vergelijkt het publieke commando met JSONL. test_fix_cli controleert onder meer projectgrenzen, veroudering, meervoudige doelen en schrijffouten. test_diagram vergelijkt uitvoerbytes en filters. De [scenariolijst](../research/python-product.md) verwijst naar de testverdeling per functie.

Gebruik npm run runtime, npm run build en npm run test:unit voor de client en het procesprotocol. Start daarna npm run test:integration en de aparte PARITY-proef hierboven. Geef de geïsoleerde host focus. integration-tests/host bevat de gezamenlijke fixtures voor editor en terminal. De map vscode/tests/experiment bevat alleen het eerdere lokale onderzoek uit 06.

## Vier importopdrachten

Voer na de wheel-, runtime- en clientbouw `npm run test:integration` uit. De suites Fix All, Padherstel en Automatisch opruimen testen de [vier uitkomsten](../user/getting-started.md#vier-importopdrachten-vanaf-0190), Escape, Auto Save, vervallen keuzes, teruggaan bij een conflict en Undo. De proef in fixAll.cjs schakelt achtergrondcontrole tijdelijk uit. Vergelijk de volledige tekst, inclusief ongewijzigde aanroepen.

## Project-venv en procesprotocol

Bouw wheel en runtime. Draai `pwsh -NoProfile -File integration-tests/project-venv.ps1`. De proef controleert de lokale archieven, installeert offline in een nieuwe .venv buiten de checkout en start een schone PowerShell. Verwacht versie en opdrachtpad uit die venv en vijf overeenkomsten tussen voorstel en toepassing. Een suite onder .venv telt niet mee voor status en controle.

Voer `npm run test:python` uit. In test_fix_cli.py verandert een resource na het aanmaken van de diagnose-invoer. Verwacht exit 2 en onveranderde bytes. Ook ontbrekende doelen, verkeerde codes en verschoven UTF-16-bereiken mogen geen deelbewerking veroorzaken.

Vergelijk in test_server_uses_cli_decisions_and_latest_buffer de volledige CLI-voorstellen met JSONL, inclusief dekkingscijfers en conflictredenen. Bij een late diagnose levert de onopgeslagen resource het keyword al. Alleen de stempel mag verschillen van een CLI-kopie met dezelfde opgeslagen inhoud.

In de host geeft cliProposal.cjs de openbare RobotCode-bereiken door aan de CLI op een kopie. fixAll.cjs vergelijkt de vier teksten en Undo. Voer daarna in een aparte PowerShell `$env:PARITY='1'` en `npm run test:integration` uit. Deze proef maakt vóór het openen van de demokopie een lokale .venv met de gebouwde wheels. Controleer de actieve kern, versie, importcontrole en ongewijzigde CLI in die map. Sluit de shell om PARITY te wissen.
