# Suiteafhankelijkheden naast RobotCode

## Afbakening op Windows x64

31 december 2026. [De pakketproef van 0.8.0](shared-core.md) bevestigt de gedeelde projectinventaris en importcontrole. De [eerste vergelijking](robotcode-overlap.md) is opnieuw gecontroleerd voor VS Code 1.151.1 en RobotCode 2.9.0. In het geïsoleerde manifest staan onder meer de keywordboom en documentatienavigatie. Gebruik RobotCode voor definities, referenties, documentatie en afzonderlijke importdiagnoses.

Herhaal na het maken van de vertrouwde proefkopie uit de eerste vergelijking. Deze aanroepen horen alleen bij de proef omdat RobotCode libraries kan laden.

```powershell
(Get-Content .vscode-test/dev/extensions/d-biehl.robotcode-2.9.0/package.json -Raw | ConvertFrom-Json).contributes.commands.command
.venv/overlap/Scripts/robotcode.exe --version
.venv/overlap/Scripts/robotcode.exe analyze --help
.venv/overlap/Scripts/robotcode.exe analyze code --help
.venv/overlap/Scripts/robocop.exe list reports
Push-Location .venv/overlap/demo
../Scripts/robotcode.exe --root . analyze code --collect-unused tests resources
Pop-Location
```

| Onderdeel | Waarneming en aanvulling |
| --- | --- |
| 11a | De optionele analyzer vermeldt afhankelijkheden, maar biedt alleen code en cache. De zeven proefbestanden gaven vier fouten, vier waarschuwingen en twee informatieve meldingen. RobotCode wijst op ontbrekende en dubbele imports. Het diagram heeft aanvullend projectbrede directe pijlen, cycli en losse bronnen nodig. |
| 11b | Geen opdracht gevonden voor omgekeerd bereik van combinaties van bronnen met aantallen unieke suites. Individuele referenties blijven bij RobotCode. |
| 11c | Drie KeywordNotUsed en één VariableNotUsed op definities, geen melding op de imports van idle.robot. Hergebruik de RobotClaude-importcontrole op regelniveau en bepaal afzonderlijk bereik vanaf suites. |
| 11d | Geen interactieve projectgraaf of Mermaid-export gevonden bij de editoropdrachten, analyseformaten of rapporten van de optionele lintinstallatie met Robocop 9.6.1. Beperk eigen navigatie tot de bronnen en importregels in de graaf. |

## Pakketproef 0.9.0

Broncommit `e9f7f9e0333745d22f39ebb768d20ed939e310f5`. De bewaarde testomgeving staat in `C:\Users\Mark Henneman\RobotClaude-Test\0.9.0-e9f7f9e`. Start de [demo](../user/getting-started.md) met Start.cmd en bekijk ook de afzonderlijke [routes](../user/dependencies.md). Geen publicatie.

| Bestand | SHA-256 |
| --- | --- |
| RobotClaude-0.9.0.vsix | `9B0D04674E703A4E474AC65FD83D4BFF04B78101068F004358E5A391D2DA8F48` |
| robotframework_robotclaude-0.9.0-py3-none-any.whl | `6A39FA6751F106364A9065DDCDF16EADED1F8DAFCA5D116D581AB2959A81312A` |
| runtime-0.9.0.zip | `E42AFDDFE3C72BD8855C50A611FCC0850469465C890395EE0A130063F04EAC2C` |

De schone installatie met npm ci, setup en doctor slaagde. npm run verify gaf 47 Python-tests, 41 unit-tests, beide Robot-importfixtures en 29 hosttests zonder fouten. Een extra [test van de verbinding](../../vscode/tests/unit/bridge.test.ts) bracht de losse unit-run op 42. Die test simuleert een onbetrouwbare map, ontbrekende runtime, annulering, een bronwijziging en cataloguswissel tijdens een aanvraag. npm run package leverde acht verwachte bestanden in 986,83 KiB. Daarvan is de lokale Mermaid 11.17.2 vóór compressie 3,41 MiB. OpenSpec valideerde alle 15 onderdelen strikt.

De [hosttest](../../integration-tests/host/dependencies.cjs) draaide met geblokkeerde externe namen. De volledige weergave na toevoeging van 200 resources renderde in 2074 ms, exclusief het inlezen en de analyse. De knop Ververs is nodig na een bronwijziging. Bij te grote diagrammen of een fout in Mermaid is de diagramtekst beschikbaar. De beheerste berichtgrootte en time-out van de kern blijven gelden. De [weergavetests](../developer/dependencies.md) combineren de echte host met een testdubbel voor de dialogen.

### Geïnstalleerde extensies en herstart

Het pakket naast RobotCode 2.9.0 in VS Code 1.151.1 slaagde voor alle 27 hosttests, inclusief Quick Fix en aanvullen met resource en library, Fix All, importcontrole, [conversie](robot-markdown.md), diagram en impact. De grote fixture renderde in 2097 ms. De selectie van de map en van beide bestanden leverde twee unieke suites op. Na wijziging van een tussenliggende import in het geheugen bleef één bekende suite over met dekkingswaarschuwing. De bronbestanden bleven gelijk. Afzonderlijke statusproeven zonder RobotCode en zonder beheerde kern slaagden.

De [extra routesproef](../../integration-tests/host/routes.cjs) op de bewaarde map leverde twee suites via Common.resource naar Collections, zowel in het volledige overzicht als bij keuze van de library. De impact van de actieve resource telde twee suites. De losse cyclus ontbrak bij impact en was als onbereikbaar gemarkeerd in het overzicht. De drie weergaven renderden in 102, 68 en 71 ms. Beide suites slaagden voor de dry-run.

Start.cmd opende tweemaal demo.robot in demo met tussentijds sluiten. De normale start liet Restricted Mode intact. Daarna slaagden in de vertrouwde testhost op dezelfde demo alle vier de importproeven met Undo. De opgeslagen demo bleef intact. CLI.cmd --format json meldde volledige dekking zonder bevindingen, exit 0. De interpreter is python\python.exe met Python 3.13.17 en Robot Framework 7.5.1 naast Start.cmd.

### Prestatieproef

De eerste [meting](../developer/testing.md#prestatieproef-met-geïnstalleerde-extensies) haalde de [grenzen](performance.md). Kleine en grote fixture gaven respectievelijk 7527 en 8968 ms bij koude start en 260 en 268 MiB gecombineerd. De hoogste p95 van beide bronnen was 29,3 en 20,9 ms voor Quick Fix en 35,4 en 38,8 ms voor completion. Fix All haalde 171,7 en 171,5 ms en de importcontrole 382 en 556 ms. Eén completion op de grote fixture duurde 408,4 ms. De grens geldt voor p95.

De tweede meting gaf respectievelijk 6994 en 9452 ms koude start en 262 en 267 MiB. De hoogste p95 voor Quick Fix was 12,9 en 15,8 ms, voor completion 24,7 en 28,7 ms, voor Fix All 171,5 en 164,7 ms en voor importcontrole 383,1 en 544,9 ms. Ook deze meting bleef binnen alle grenzen. De bewaarde versie 0.7.0 opende opnieuw via haar eigen Start.cmd.

### Interactie in een apart profiel

Een kopie van het geïnstalleerde profiel opende de map routes onder de naam routes9 met een kopie van de democatalogus en ingeschakelde importcontrole. De losse cyclus kreeg zowel onbereikbaar op beide resources als onzeker op beide cyclische pijlen. Common.resource regel 2 naar Collections kreeg geen gebruik. De opgeslagen CLI-JSON gaf dezelfde vijf imports zonder gebruik en twee onzekere cyclische imports, exit 2. Met filter Common en Enter bleef de telling twee suites en bleef Common bereikbaar. Herstel liet beide suites terugkomen. Een extra bestandsnaam met een sluitende haak, procenttekens en een Mermaid-instructie verscheen als gecodeerd label. De knoppen gebruiken tekst. Navigatie accepteert alleen bekende posities in de actuele weergave. De webview blokkeert externe bronnen met default-src none. Er is geen afzonderlijke pakketregistratie van netwerkverkeer gemaakt.

Na inklappen van los en rechts bevatte afhankelijkheden.md de keten First.robot → links/Steps.resource → Common.resource → Collections, de legenda en relatieve paden. Second.robot stond er als losse suite bij. De verborgen takken ontbraken. De opslagdialoog schreef uitsluitend in de tijdelijke proefmap. De testdubbel controleerde daarnaast annuleren en overschrijven. Na zoomen, herstel en markering van Common is de eigen proefkern beëindigd. De knop Markdown opslaan weigerde de verouderde aanvraag en vroeg om verversen. Ververs startte een nieuwe kern. Navigatie via de knop Open Common.resource selecteerde de volledige tweede regel. Deze proeven controleren functioneel gedrag. Visuele weergave buiten VS Code kan per Mermaid-versie verschillen.

## Compatibiliteitsproef 0.9.1

Op Windows x64 weigerde de officiële VS Code 1.149.0 (fd90a6de) de VSIX van 0.9.0 met de melding dat de extensie niet compatibel was. Het verpakte manifest vereiste 1.150.0. Dezelfde editor accepteerde de VSIX van 0.9.1. De [beschrijving van de testomgeving](../developer/development-environment.md#minimumversie-van-vs-code) geeft de herhaalstappen. De aanvullende functies en de integratie met RobotCode 2.9.0 zijn ongewijzigd.

Broncommit `7aa5ff820e08de1efb931bcce6f7300726421c2a`. In VS Code 1.149.0 slaagden npm ci, setup, doctor, verify en package. De controles omvatten 47 Python-tests, 42 unit-tests, de Robot-fixtures en 29 hosttests. De geïnstalleerde VSIX slaagde in een nieuw profiel voor vijf gerichte tests van status, Markdown en suiteafhankelijkheden. De CLI uit de uitgepakte [release](https://github.com/mrkhme/robotclaude/releases/tag/v0.9.1) controleerde de demo zonder bevindingen.

| Bestand | SHA-256 |
| --- | --- |
| RobotClaude-0.9.1.vsix | `A7A108F8CDFB54F6E45B118144BE2745BA3E85FD34CF8F192D364D12BEB0F511` |
| robotframework_robotclaude-0.9.1-py3-none-any.whl | `AE33F0191D521ED6CF6530A73B7F3B421ACF787A0121C90BBDDDE589C1A37AB6` |
| runtime-0.9.1.zip | `54F7CD244028555C8BC6D51254AA66B39E1416AC9507F6D4705BC45756159427` |
| RobotClaude-0.9.1-windows-x64.zip | `5B92B54180515CDA7B580B65FD577561800D614E00C1504195368FE3565DCA6C` |

Op de bewaarde demo in `%USERPROFILE%\RobotClaude-Test\0.9.1-7aa5ff8` werkten in 1.149.0 Quick Fix en aanvullen voor zowel Resource als Library met Undo. De CLI gaf exitcode 0. Een afzonderlijk profiel met VS Code 1.151.1 accepteerde dezelfde VSIX en slaagde voor de statuscontrole en de Quick Fix met Undo. De pakketcontrole weigert de eerdere hogere minimumversie.
