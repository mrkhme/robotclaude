# Python-product · migratie vanaf 0.17.1

## Referentie en functiegrenzen

Op 1 januari 2027 zijn npm ci, npm run setup en npm run doctor geslaagd vanaf 96d84e5 op de versies uit [ADR 007](../decisions/ADR-007-python-product.md). De [vorige pakketproef](auto-remove.md#pakketproef-0171) blijft beschikbaar. Gebruik voor de nulmeting dezelfde voorbeelden en de daar gemeten kleine en grote fixture. Koude start 7255 en 9056 ms, Fix All p95 23,9 en 135,5 ms. VSIX bevat alleen metadata, README en dist/extension.js. Het wheel bevat de Python-modules en vijf referentiecatalogi. Runtimeversies staan in runtime.json.

| Opdracht of provider | Invoer | Eigenaar vóór migratie → CLI | Referentieresultaat / vergelijking |
| --- | --- | --- | --- |
| status, installRuntime | map, interpreter | status.ts en Project → status | versie, herkomst en beperkingen. Installatie, vertrouwen en RobotCode-activering horen bij de host |
| catalog, refreshCatalog | bestand, configuratie en interpreter | Project → catalog | actuele lokale bronnen en notities. Elk CLI-proces leest opnieuw |
| CompletionItemProvider | bestand en positie | actions en completion.ts → suggest | naam, bron en import als gecombineerde bewerking |
| Externe completion | prefix en omgeving | references → references | module, distributie, versie en beschikbaarheid |
| CodeActionProvider voor keyword | actuele KeywordNotFound en bron | actions en fixes.ts → fix imports | Settings met één gekozen Resource of Library |
| CodeActionProvider voor pad | ResourceNotFound, aanroepen en keuze | repair en repair.ts → fix imports | vervanging van bestaand pad met behoud van commentaar |
| fixAll | diagnoses en keuzes | actions en fixAll.ts → fix imports | gezamenlijk voorstel, één Undo in de editor |
| inspectImports en meldingen | project | Project.check en review → check imports | examples/demo geeft exit 0, complete true, schemaVersion 1 en lege findings en errors |
| Verwijderactie en automatisch opruimen | regel en gebruik | usage, automatic en review.ts → fix imports --remove | uitsluitend gekozen regel. Opslagmoment, bufferhistorie en Undo zijn editorinteracties |
| convert | suite en presentatieconfiguratie | Project.convert → convert | bytes op stdout, bron intact, omgekeerde conversie herstelt oorspronkelijke tekst |
| createDependencyGraph | project, richting, selectie en gebruik | graph en diagram.ts → graph | dezelfde Mermaid, cycli, impact en bereik, inclusief verborgen suites voor de telling |
| Experiment 06 | vast lokaal corpus | trial en baseline | ontwikkelproef buiten product en VSIX, stopbesluit blijft gelden |

## Scenario’s vóór de verplaatsing

De regelnummers horen bij 96d84e5. Een geparametriseerde registratie omvat alle varianten uit de lus. De client- en integratieproeven blijven behouden behalve waar een vervanging expliciet wordt verantwoord.

| Bestand | Regel en scenario | Te behouden controle |
| --- | --- | --- |
| test/host/automatic.cjs | 23 · RobotCode opslaacties | Host, publiek gedrag en editorresultaat |
| test/host/automatic.cjs | 60 · direct, resterend gebruik, intrekken en Undo | Host, publiek gedrag en editorresultaat |
| test/host/automatic.cjs | 151 · offline Browser na de laatste aanroep en Undo | Host, publiek gedrag en editorresultaat |
| test/host/automatic.cjs | 173 · handmatig, meerdere regels en uitzondering | Host, publiek gedrag en editorresultaat |
| test/host/automatic.cjs | 193 · uitzonderingen volgen de actuele regel bij herhaald opslaan | Host, publiek gedrag en editorresultaat |
| test/host/automatic.cjs | 220 · vertraging, handmatig overslaan en Auto Save na Undo | Host, publiek gedrag en editorresultaat |
| test/host/automatic.cjs | 250 · focusverlies | Host, publiek gedrag en editorresultaat |
| test/host/catalog.cjs | 7 · catalogus en buffers | Host, publiek gedrag en editorresultaat |
| test/host/catalog.cjs | 72 · Collections zonder configuratie en vernieuwen | Host, publiek gedrag en editorresultaat |
| test/host/catalog.cjs | 108 · offline aanvullen zonder installatie | Host, publiek gedrag en editorresultaat |
| test/host/deep.cjs | 28 · diepe suite en resource, zonder probleem, ontbrekende resource of library | Host, publiek gedrag en editorresultaat |
| test/host/deep.cjs | 128 · Fix All herstelt een verplaatste resource in een resource | Host, publiek gedrag en editorresultaat |
| test/host/dependencies.cjs | 9 · gedeelde bron, map, multiselectie, gewijzigde buffer en ontbrekend doel | Host, publiek gedrag en editorresultaat |
| test/host/fixAll.cjs | 58 · Ctrl+. en opdrachtenpalet, volledige suite, direct toepassen en Undo | Host, publiek gedrag en editorresultaat |
| test/host/fixAll.cjs | 77 · gedeeltelijk herstel zonder bevestiging | Host, publiek gedrag en editorresultaat |
| test/host/fixAll.cjs | 82 · bronkeuze, submenu en resource | Host, publiek gedrag en editorresultaat |
| test/host/fixAll.cjs | 105 · ongewijzigde demo bij opslaan en herstel met importcontrole aan | Host, publiek gedrag en editorresultaat |
| test/host/fixAll.cjs | 134 · bron verdwijnt tijdens selectie | Host, publiek gedrag en editorresultaat |
| test/host/fixes.cjs | 126 · login, Collections, dubbele naam en kindresource | Host, publiek gedrag en editorresultaat |
| test/host/fixes.cjs | 215 · verouderde actie en onbekende naam | Host, publiek gedrag en editorresultaat |
| test/host/markdown.cjs | 11 · bestandsproef | Host, publiek gedrag en editorresultaat |
| test/host/markdown.cjs | 96 · preview, instellingen, afbreken en conflicten | Host, publiek gedrag en editorresultaat |
| test/host/markdown.cjs | 162 · wisselen, terugwisselen en één Undo | Host, publiek gedrag en editorresultaat |
| test/host/matrix.cjs | 30 · suggesties vóór diagnose en naast RobotCode | Host, publiek gedrag en editorresultaat |
| test/host/matrix.cjs | 72 · automatische suggestie na typen | Host, publiek gedrag en editorresultaat |
| test/host/matrix.cjs | 170 · gelijke namen tonen bronnen en verbergen zichtbare import | Host, publiek gedrag en editorresultaat |
| test/host/matrix.cjs | 205 · wijzigingen sluiten een geopende suggestielijst | Host, publiek gedrag en editorresultaat |
| test/host/matrix.cjs | 278 · onopgeslagen bronwijziging sluit een geopende suggestielijst | Host, publiek gedrag en editorresultaat |
| test/host/matrix.cjs | 319 · verwijderde bron vóór het bestandsevent en Undo | Host, publiek gedrag en editorresultaat |
| test/host/matrix.cjs | 361 · meet warme completion met en zonder RobotClaude | Host, publiek gedrag en editorresultaat |
| test/host/matrix.cjs | 419 · Resource en Library, nieuwe en bestaande Settings | Host, publiek gedrag en editorresultaat |
| test/host/parity.cjs | 16 · projectinstelling, buffer, opslaan, CLI en herstel | Host, publiek gedrag en editorresultaat |
| test/host/preview.cjs | 9 · annuleren, sluiten, wisselen, bevestigen en Undo | Host, publiek gedrag en editorresultaat |
| test/host/probe.cjs | 31 · Proef | Host, publiek gedrag en editorresultaat |
| test/host/repair.cjs | 51 · diagnose in suite en resource | Host, publiek gedrag en editorresultaat |
| test/host/repair.cjs | 102 · splitsing | Host, publiek gedrag en editorresultaat |
| test/host/status.cjs | 4 · Status | Host, publiek gedrag en editorresultaat |
| test/host/trial.cjs | 13 · expliciete opdracht, weigering, toestemming en aparte diff | Host, publiek gedrag en editorresultaat |
| test/host/usage.cjs | 11 · schakelaar, overzicht, direct verwijderen, onzekerheid en Undo | Host, publiek gedrag en editorresultaat |
| test/unit/automatic.test.ts | 31 · mapisolatie, timeout en intrekken tijdens opslag | Client, interactie en bewerking |
| test/unit/baseline.test.ts | 21 · lokale rangschikking blijft begrensd en behoudt de kandidaatidentiteit | Experiment 06 |
| test/unit/baseline.test.ts | 31 · vooraf gelabelde lokale vragen, inclusief de juiste bron | Experiment 06 |
| test/unit/bridge.test.ts | 45 · vertrouwen, runtime, annulering en wijzigingen tijdens analyse | Protocol en buffers |
| test/unit/completion-provider.test.ts | 45 · annulering, snel gewijzigde tekst en nieuwe catalogus verwerpen vertraagde resultaten | Client, interactie en bewerking |
| test/unit/completion-provider.test.ts | 97 · verder typen sluit de nieuwe lijst niet, wijzigingen aan de invoegcontext wel | Client, interactie en bewerking |
| test/unit/dependencies.test.ts | 69 · labels blijven data en markeringen behouden hun betekenis | Mermaid naar Python, opdracht in client |
| test/unit/dependencies.test.ts | 77 · projectkeuze, actualiteit, links en bestaande uitvoer | Mermaid naar Python, opdracht in client |
| test/unit/fixAll.test.ts | 34 · blokkeer gewijzigde diagnose, doel, alleen-lezen en ontbrekende RobotCode | Client, interactie en bewerking |
| test/unit/fixes.test.ts | 36 · alleen lokale Robot-documenten, weigering zonder tweede edit | Client, interactie en bewerking |
| test/unit/process.test.ts | 9 · versie, time-out en invoergrens | Procesprotocol |
| test/unit/process.test.ts | 22 · twee mappen, bufferdelta, schijf, uitval, herstart en opruiming | Procesprotocol |
| test/unit/process.test.ts | 98 · binaire conversie en graaf via de beheerde JSONL-kern | Procesprotocol |
| test/unit/runtime.test.ts | 20 · alleen expliciete lokale inrichting, afwijzing, herstel en mislukte upgrade | Runtime-integriteit |
| test/unit/selectImports.test.ts | 47 · geen keuze bij nul of volledige dekking | Client, interactie en bewerking |
| test/unit/selectImports.test.ts | 52 · 18 van 20 zonder bevestiging | Client, interactie en bewerking |
| test/unit/selectImports.test.ts | 56 · Escape en terug bij echte bronkeuzes zonder slotvraag | Client, interactie en bewerking |
| test/unit/status.test.ts | 12 · alleen een actuele, exacte keywordcel | Client, interactie en bewerking |
| test/unit/status.test.ts | 28 · status onderscheidt beschikbaarheid en waargenomen analyse | Client, interactie en bewerking |
| test/unit/status.test.ts | 65 · herhaald activeren leest bestaande meldingen en luistert eenmaal per wijziging | Client, interactie en bewerking |
| test/unit/trial.test.ts | 35 · lokale selectie, exacte minimale preview en aparte bevestiging van beide wijzigingen | Experiment 06 |
| test/unit/trial.test.ts | 58 · geen aanvraag bij uitgeschakeld, onvertrouwd, leeg, geweigerd en ingetrokken | Experiment 06 |
| test/unit/trial.test.ts | 76 · eenmalig akkoord en tijdelijke ID | Experiment 06 |
| test/unit/trial.test.ts | 89 · ongeldige, dubbele, te lange, lege of te veel antwoorden, fout, timeout en annulering | Experiment 06 |
| test/unit/trial.test.ts | 125 · gewijzigde bron, doel, revisie, annulering en selectie | Experiment 06 |
| test/unit/trial.test.ts | 140 · namen zijn data, maximaal twintig kandidaten en vijf antwoorden | Experiment 06 |

## Productscheiding

Versie 0.18.0. Na de verhuizing zijn npm ci, setup, doctor, typecheck, de unittests en package met vijf VSIX-bestanden geslaagd. De zelfstandige bouw via python -I -m flit_core.wheel python --outdir .work/independent slaagde ook. De console-ingang is buiten de checkout in een lege venv met alleen pip, het eigen wheel en Robot Framework 7.5.1 getest. Met alleen Scripts en System32 op PATH gaven --version, check imports . --format json en graph . op een demokopie respectievelijk 0.18.0, de ongewijzigde referentie en Mermaid. Ook de onafhankelijke flit_core-build is in een tweede lege venv geïnstalleerd. Status, catalogus, suggesties, referenties, graaf, controle en conversie op de demokopie gaven exit 0. Met fix imports unused.robot --remove 2 --apply verdween exact de ongebruikte Collections-regel uit een extra suite. Voor CI blijft check imports het contract. Er is geen repositoryworkflow onder .github/workflows.

De referentiehost gaf 47 geslaagde proeven. Eén conversieaanroep viel samen met het opnieuw installeren van de CLI en vond robotclaude.exe niet. Herhaal in de gezamenlijke controle met ongewijzigde installatie. De host bevestigde ook ResourceNotFound en KeywordNotFound samen in deep-login.robot.

## Migratie van tests en resultaten

De 85 Python-tests en 42 clienttests slaagden met de nieuwe mappen en het geïnstalleerde wheel. Slechts één functionele TypeScript-test verdween. De [graafvergelijking](graph-migration.md) koppelt de labeltest aan de vooraf geslaagde Python-vervanging met identieke invoer. De beveiliging van het uitvoerpad blijft bij de client. Voor de andere scenario’s blijven de oorspronkelijke controles bestaan.

- [Catalogus en suggesties](source-migration.md) koppelt status, buffers, beide completionroutes en referenties aan Python. De aparte PARITY-hostproef slaagde met de geïnstalleerde CLI. Bij de configuratiewissel onderscheidt Fixture.Collections de expliciete bron van de standaardlibrary die ook zonder configuratie beschikbaar is.
- [Herstel](fix-migration.md) koppelt individuele acties, Fix All, Quick Pick, padherstel en verwijderen aan tests. De automatische selectie uit review.ts staat in Project.request. Removal.test_automatic_proposal controleert de eerder gebruikte regel, gewijzigd project en opslag. Het moment, de actieve versie, timelimiet en Undo blijven clienttaken.
- test_markdown.test_installed_cli_and_editor vergelijkt bytes bij conversie in beide richtingen. De oorspronkelijke hostproeven voor bestandsconflicten, bevestiging en Undo blijven integraal. De diepe imports vallen tevens onder test_domain_catalog. De CLI-controle blijft gedekt door test_cli en test_removal.
- De JSONL-vergelijking in test_source_cli en process.test.ts dekt de server en client. bridge.test.ts en runtime.test.ts bewaken vertrouwen, versies, integriteit, stoppen en herstart. De oude scripts zonder Mocha-registratie zijn bewaard onder integration-tests/host. demo en demoConversion toetsen de installatie en conversie, routes de volledige graaf en performance de grenswaarden. discovery en symbols blijven onderzoeksproeven voor RobotCode.

De [volgende change](../../openspec/changes/archive/2027-01-01-unify-import-fixes/proposal.md) blijft apart. De huidige batch herstelt een unieke verplaatsing of verwerkt bestaande diagnosekeuzes. De vier gecombineerde opdrachten en standaardmarkering uit het vervolg zijn geen onderdeel van 0.18.0. Voor de terugweg komt de SHA-256 van de bewaarde 0.7.0-VSIX overeen met [het oorspronkelijke verslag](fix-all.md).

npm run verify slaagde met 85 Python-tests, 42 clienttests, vier Robot Framework-controles en 49 hosttests. De conversie met één Undo slaagde bij de herhaling. De vergelijkingen bevestigden dezelfde Resource- en Library-bewerkingen, padvervanging en Mermaid op schijf. Een gewijzigde buffer verandert alleen het editorresultaat tot opslaan. De strikte OpenSpec-controle gaf 18 van 18. Pakket en prestatietoets volgen vanaf de broncommit.

## Pakketproef 0.18.0

Broncommit e2e82af70d064b41b31f117af17f4aa01dd2b5f0. Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. Start via C:\Users\Mark Henneman\RobotClaude-Test\0.18.0-e2e82af\Start.cmd. De [gebruikersproef](../user/getting-started.md) werkt vanuit de bewaarde demo. De bouw gebruikte de vastgelegde bronnen. Drie reeds aanwezige niet-gevolgde paden vielen buiten de pakketten.

SHA-256 na installatie en hercontrole

    EBD6F508CD767BAED389C2DF5E6EA6FA5EF54898F93CA48F47F63BD8D7523707  RobotClaude-0.18.0.vsix
    9B1DE069E6FEB73AAB874A5B3BB33858AAB9AF0071681BFDB7288B9C9C9BCC28  robotframework_robotclaude-0.18.0-py3-none-any.whl
    3FDDF2FE3504EF4A7B06051FDF612B63AF4B891AFBBD73867B8A976FEF0405A5  runtime-0.18.0.zip
    E6732F8C2CE3E31917A8F1DD06581C0A9BD3FDDA8987A3489D2471007D78E6E1  runtime.json
    A46196098D92A30CB8B68C426D8D9A35B048D7936FC2CD9959B8C5C6F57524C8  robotframework-7.5.1-py3-none-any.whl

De geïnstalleerde bundel is bytegelijk aan de productiebuild. De vijf Robot-tests in de demo en workshop slaagden in dry-run. CLI.cmd --format json gaf complete true, lege errors en findings en exit 0. De eerste geïntegreerde PowerShell opende in demo en vond de eigen python\Scripts\robotclaude.exe. Beide hulpvormen waren gelijk. Versie 0.18.0 en check imports . gaven exit 0.

### Herhaling zonder lokaal Robot Framework-wheel

De eerste bouw gebruikte de bestaande .tools-cache. Zonder wheel bleek pip de invoer -r - als bestandsnaam te lezen. De bouw schrijft daarom de vergrendelde regel naar een lokaal bestand en behoudt --require-hashes. De demobouw gebruikt het gecontroleerde exemplaar uit dist/runtime. In een aparte checkout met deze scriptwijziging, lege .venv en alleen de twee gecontroleerde CPython-archieven in .tools slaagden npm ci, Python-setup, runtime, build, package en demo.ps1 met vijf geslaagde dry-runtests. De interne pip-cache kon het opgegeven wheel leveren. Het bewaarde pakket bleef intact. De losse bouw had andere hashes. Vergelijking van de wheel-inhoud wees alleen verschillen in regeleinden en de bijbehorende RECORD-hashes uit.

Bij het draaien van de volledige ontwikkeltests in de minimale wheelomgeving ontbrak de testparser markdown_it. Na toevoeging van de twee vergrendelde testafhankelijkheden markdown-it-py en mdurl slaagden alle 85 tests zonder Node en VS Code op PATH. De CLI-proeven, inclusief conversie, slaagden al zonder deze testafhankelijkheden.

### Vergelijking met de geïnstalleerde VSIX

De eerste matrix eindigde met 47 geslaagde controles en één ontbrekende actie. De vergelijking vroeg na Undo meteen een actie op zodra er twee diagnoses stonden. Dat aantal kon nog van de vorige versie zijn. De hosttest wacht nu ook op de actuele provideractie en op heranalyse vóór Undo. Met dezelfde VSIX slaagden vervolgens alle 48 matrixproeven. Ze omvatten bij de vier importroutes de volledige tekst, RobotCode-heranalyse, dry-run en herstel met één Undo. Bij het apart gestarte PARITY-profiel kwamen catalogus, status, aanvullende suggesties, externe bronnen en de importcontrole overeen.

De statusproeven zonder RobotCode en zonder runtime slaagden. De tweede gaf installatieadvies. Het routesvoorbeeld bevatte beide suites, de gedeelde library en de losse cyclus. Vier conversies van de geïnstalleerde demo op een tijdelijke kopie kwamen overeen met de CLI en slaagden voor dry-run.

### Prestaties en herstart

De [prestatieproef](performance.md) gebruikt dertig warme metingen per route. Tijden in ms, geheugen in MiB voor host en Python samen. De eerste grote proef stopte in de voorbereiding van de volgende meting. Na Undo was de tekst gelijk, maar de verwachte actieve editor met twee KeywordNotFound-meldingen werd binnen 30 seconden niet waargenomen. De precieze oorzaak is niet vastgesteld. Een herhaling van de volledige grote fixture in een vers profiel met dezelfde VSIX, meetcode en grenzen slaagde. Beide onderstaande reeksen zijn compleet zonder time-outs.

| Project | Koude start | Fix R p95 | Fix L p95 | Aanvullen R p95 | Aanvullen L p95 | Fix All p95 | Controle p95 | MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Klein | 7325 | 23,4 | 22,9 | 20,7 | 20,9 | 19,6 | 401,1 | 291 |
| Groot | 6195 | 5,3 | 15,0 | 9,7 | 6,7 | 52,3 | 455,3 | 303 |

Alle grenzen gehaald. Een losse warme aanvulling voor een library duurde 115,3 ms in het grote project. De grens van 60 ms geldt voor p95.

Start.cmd is tweemaal uitgevoerd met tussentijds sluiten en controle van het beëindigde proces. Beide keren verscheen tests/demo.robot met de eigen demo-, profiel- en extensiemappen en Restricted Mode. Vertrouw zelf alleen de bekende demo. De afzonderlijke vertrouwde testhost gebruikte vóór en na die herstart hetzelfde geïnstalleerde profiel. In beide nieuwe geïntegreerde terminals slaagden Get-Command, hulp met en zonder argumenten, versie en check imports . zonder activatie, expliciet CLI-pad of meegegeven werkmap. De vier Resource- en Library-acties met Undo, het padherstel in orders.robot en drie workshopaanvullingen slaagden beide keren. Na herstart gaf CLI.cmd opnieuw exit 0. De voorbeeldbestanden en de vijf controlesommen bleven gelijk. Er is niets gepubliceerd.

## Uitgangssituatie van stap 12a

De [pakketproef van 0.19.0](fix-all.md#pakketproef-0190) controleerde de vier varianten op schijf en in de editor. De eerste vergelijking miste een geïnstalleerde project-venv en een rechtstreekse vergelijking met het procesprotocol bij een late melding.

| Variant | Beslissingen in Python | Dekking bij aanvang |
| --- | --- | --- |
| Missing | actions.batch berekent dekking, zichtbaarheid en conflicten. fix_cli.py beoordeelt nog of alle keuzes zijn gemaakt. | test_domain_batch.py en fixAll.cjs |
| Broken | repair_batch controleert paden, buffers en bibliotheekmetadata. De CLI controleert de opgegeven regelnummers. | test_repair.py en repair.cjs |
| Unused | usage.review bepaalt gebruik. Een foutief aangeleverd bereik kon buiten de gebruikscontrole vallen. | test_fix_cli.py en automatic.cjs |
| All | combined berekent de volgorde en de volledige bewerking. Er ontbrak een proef met een ontbrekende melding én een onafhankelijke verwijdering. | test_fix_cli.py en fixAll.cjs |

De client leest diagnoses, toont Python-voorstellen en bewaakt versies, rechten en Undo. De CLI vertaalt paden en keuzes naar identifiers. Losse Quick Fix en expliciete verwijdering blijven aparte ingangen. Er vervalt geen TypeScript-test.

## Beslissingen en bewijs voor stap 12a

Een lege lijst met meldingen liet bij All eerder een onafhankelijke verwijdering toe terwijl een aanroep nog een importkandidaat had. Python weigert nu het hele voorstel voor dat bestand bij ontbrekende vereiste invoer. De catalogus kan zo'n voorstel tegenhouden. Alleen een actuele diagnose kan een aanvulling toestaan. De kern levert ook de openstaande namen of regelnummers in `pending`.

| Scenario | Controle |
| --- | --- |
| Lokale installatie en gebruik | project-venv.ps1 installeert offline buiten de checkout. Een tweede shell controleert opdrachtpad, versie, status, uitsluiting, vier varianten en een expliciete keuze op kopieën. |
| Gescheiden omgevingen | parity.cjs controleert de eigen projectopdracht naast de actieve editor. bridge.test.ts en process.test.ts bewaken vertrouwen en procesgrenzen. |
| Geldige, ontbrekende en ongeldige invoer | test_fix_cli.py controleert per doel de stempel, bron, code, UTF-16 en ongewijzigde bytes. Testbestanden met uitvoerbare code laten geen marker achter. |
| Zelfstandig herstel | test_repair.py en test_fix_cli.py controleren uniek padherstel en ongebruik zonder analyzer. |
| Gelijke invoer en late diagnose | test_server_uses_cli_decisions_and_latest_buffer vergelijkt de CLI met JSONL voor vier varianten en een gewijzigde resource. fixAll.cjs controleert de uiteindelijke tekst en Undo met echte meldingen. |
| Veroudering of uitval | fixAll.test.ts, selectImports.test.ts, repair.cjs en automatic.cjs controleren uitval, annuleren, teruggekeerde paden en Auto Save. |

De functionele TypeScript-tests zijn behouden. De procesproef simuleert de late melding reproduceerbaar. De duur van een onderstreping in de editor blijft afhankelijk van RobotCode.

## Pakketproef 0.19.1

Broncommit 0963be85b29a5cd4578f84f2396217e19e48a045. Start via `C:\Users\Mark Henneman\RobotClaude-Test\0.19.1-0963be8\Start.cmd`. Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1.

SHA-256

    E80D93EF75E4516229D0F2B675B2D18750D06F1B31A743B62205851C21E1B8A1  RobotClaude-0.19.1.vsix
    5306D5BCDB533C594EEDBEBAD6712DBD0E51D8A4C455CC40AF9A36F5F6FB9BDC  robotframework_robotclaude-0.19.1-py3-none-any.whl
    FD11F56198A1613B1C8045A68F8CBB673623737740492028B8BEAB36422DAC92  runtime-0.19.1.zip

De vijf versies en de vijf controlesommen zijn gecontroleerd. npm run verify slaagde met 101 Python-tests, 42 TypeScript-tests, vier Robot-proeven en 53 hosttests. De offline project-venv en PARITY slaagden. De geïnstalleerde VSIX doorstond 52 hosttests, waaronder de vier MVP-combinaties, en de afzonderlijke vergelijkingsproef met project-venv. De vijf demotests slaagden in dry-run. Zonder RobotCode bleef de kern actief. Zonder runtime in een apart profiel verscheen installatieadvies. Alle prestatiegrenzen zijn gehaald. De CLI heeft voor ontbrekende aanroepen nog steeds expliciete diagnose-invoer nodig. Een late melding kan een nieuwe poging vereisen. Er is niets gepubliceerd.

Start.cmd opende tweemaal tests/demo.robot met een eigen profiel. Beide vensters zijn normaal gesloten. De map bleef in Restricted Mode. De editorproeven gebruikten de geïsoleerde testhost. De CLI draaide in PowerShell met de map en PATH uit de terminalinstellingen, buiten de geïntegreerde terminal. Beide hulpvormen waren gelijk en check imports . gaf complete true zonder bevindingen. Bij de schrijfproef op een kopie gaven alle vier varianten de verwachte tekst.

[Prestatiegrenzen](performance.md) met 30 warme metingen per route, tijden in ms.

| Project | Start | Quick Fix p95 per bron | Completion p95 per bron | Fix All p95 | Controle p95 | Host en kern (MiB) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| small | 4746 | 4.4 / 8.7 | 7.1 / 12.4 | 14.3 | 379.1 | 289 |
| large | 5597 | 11.1 / 10.2 | 9.1 / 13.8 | 93.9 | 445.4 | 295 |
