# Fix All Missing Imports

## Beginsituatie van stap 12 op 1 januari 2027

De geïsoleerde ontwikkelhost met RobotClaude 0.18.0, VS Code 1.151.1 en RobotCode 2.9.0 reproduceerde beide tekortkomingen in 11 seconden. De twee controles toetsten het oude gedrag. Gebruik een schone kopie van de demo en de versie van [fixAll.cjs](../../integration-tests/host/fixAll.cjs) en [repair.cjs](../../integration-tests/host/repair.cjs) uit commit `edc3a14`. De extra gevallen draaiden in tijdelijke kopieën van die hosttests.

1. Open vanuit de Fix All-proef een nieuwe suite onder `tests` met één test die eerst `Reset Account` en daarna `Log In As Customer` aanroept. Wacht op twee KeywordNotFound-meldingen, vraag de catalogus op en kies de eerste kandidaat in Fix All Missing Imports. De opdracht gaf `true` en voegde alleen `../resources/admin.resource` toe. De lijst in `selectImports.ts` toonde geen dekking. Na de keuze ontbrak uitleg dat auth ook Reset Account levert en dus botst met admin.
2. Open vanuit de padherstelproef een nieuwe suite onder `tests` met `Resource    old/auth.resource` en de stappen `Log In As Customer` en `Start Session`. Wacht op ResourceNotFound en beide KeywordNotFound-meldingen. Vraag de catalogus op en voer dezelfde opdracht uit. De opdracht gaf `true` en wijzigde alleen het pad naar `../resources/auth.resource`. Na heranalyse resteerde één KeywordNotFound. De vroege terugkeer na `moved_resource` in `actions.py` sloeg de aanvulling met `../resources/session.resource` over.

## Previewproef op 31 december 2026

Windows, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17, Robot Framework 7.5.1. [Herhaalprocedure](../developer/fix-all.md).

De suite op schijf bevatte de sectiekop en Example. De twee ingesprongen regels waren onopgeslagen. De volledige diff was als verwacht.

```diff
+*** Settings ***
+Resource    ../resources/session.resource
+Resource    ../resources/auth.resource
+
 *** Test Cases ***
 Example
     Start Session
     Log In As Customer
```

`npm run test:preview` slaagde. Annuleren, sluiten en naar het doel wisselen lieten de tekst intact. Na bevestiging voegde de proef beide imports samen in. De dry-run slaagde. Met vensterfocus herstelde één Undo ook de onopgeslagen regels. Het bestand op schijf bleef gelijk.

## Verificatie van 0.7.0

Broncommit `dcf4f9cc0b6738aa1d54e51485245af07cadcf15`. Bewaard pakket `%USERPROFILE%\RobotClaude-Test\0.7.0-dcf4f9c\RobotClaude-0.7.0.vsix`. SHA-256 `0AF11A224ABACD9C63B76EBAFFDACFC8134F49807B2DDC33902397BE5147E2F6`. De VSIX bevat alleen de twee metadatabestanden, het manifest, README en de bundel. De geïnstalleerde bundel en productiebuild hebben dezelfde hash. De [MVP](mvp-0.5.1.md) heeft nog de oorspronkelijke hash.

Na annuleren liep de eerste gerichte proef vast bij een onmiddellijke herstart. Na expliciet herstel van de editorfocus en wachten op het actieve doel slaagden de herhaling en `npm run verify` met 212 unittests, negen Robot-dry-runs en 25 hostproeven. De bewaarde demo slaagde ook afzonderlijk met de projectinterpreter.

| Scenario | Controle en uitkomst |
| --- | --- |
| Drie ingangen en importcontrole | In de ontwikkelhost was Fix All zichtbaar onder Ctrl+. naast Collections. Het contextmenu en het opdrachtenpalet openden de diff. Imports controleren was standaard grijs. De statusbalkknoppen, annuleren, bevestigen en Ctrl+Z werkten. De hosttest herhaalt de demo met de controle aan. |
| Volledige dekking | De [demostappen](../user/auto-import.md#fix-all-missing-imports) leverden direct de twee verwachte regels. Opslaan alleen voegde niets toe. RobotCode meldde daarna bij bevestiging geen van beide namen meer. De resultaatkopie slaagde voor de dry-run. |
| Conflicten en indirect gebruik | De resourceproef koos auth.resource voor Reset Account. Unitproeven controleren beide volgordes van indirect gebruik, het overslaan en herzien van een keuze en behoud van bestaande en gekwalificeerde aanroepen. |
| Gedeeltelijk en leeg | In de host bleven van vier meldingen twee onbekende namen over. De unitproef met 18 van 20 controleert beide regelnummers. Nul treffers en alles uitvinken leveren geen edit op. |
| Herstel en actualiteit | De [hosttests](../../integration-tests/host/fixAll.cjs) vergelijken de volledige tekst na bevestigen en één Undo. Escape en bronverwijdering na verwerking van het event voorkwamen de edit. Testdubbels blokkeren een gewijzigde diagnose, doelversie, ontbrekende RobotCode en een alleen-lezen doel. |

De analyse blijft beperkt tot ondersteunde statische aanroepen en de actuele meldingen. Een bestandsevent dat nog niet is verwerkt kan de hercontrole voor zijn. Er is geen garantie voor dynamisch gebruik of een meting voor zeer grote suites.

De geïnstalleerde 0.7.0 in het nieuwe profiel buiten de repository slaagde voor 23 van 23 pakketproeven. Dat omvat de vier MVP-combinaties, importcontrole en alle vijf Fix All-proeven. De afzonderlijke statusproef met uitgeschakelde RobotCode slaagde. In de bestaande completionproef met verwijdering vóór het bestandsevent volgde een volledige bewerking met herstel via één Undo.

## CLI-proef 0.19.0 vóór editorintegratie

De lokale robotclaude.exe las in een tijdelijke map steeds dezelfde suite met een verplaatste auth.resource, String, Login en Append To List en gestempelde fixturemeldingen voor beide aanroepen. Alle vier dry-runs lieten de bytes intact. Met --apply herstelde Missing het pad en voegde Collections toe, Broken herstelde alleen het pad, Unused behield alles wegens de onzekere importketen (exit 1) en All herstelde het pad, voegde Collections toe en verwijderde String. De eerste 87 Python-tests slaagden, inclusief keuze, conflict, CRLF en een tweede proef van Unused met geldige bronnen.

## Host en grensgevallen in 0.19.0

In de eerste ontwikkelrun blokkeerde een ongerelateerde .robot.md-melding de toepassing van een geldige toevoeging. De client vergelijkt nu ook de redenen bij hercontrole en toont de melding bij een ontbrekende bewerking. De kern blokkeert verwijderen bij een onvolledig project. In de tweede run slaagden de vier varianten bij uitgeschakelde achtergrondcontrole, de bronkeuze inclusief herzien en afbreken, Undo en Auto Save na Fix All.

In beide runs faalde de proef met een geopende suggestielijst na bronverwijdering. Een achtergrondcontrole kan de verdwijning voor het bestandsevent zien. De provider sluit daarom ook een eerder aangeboden lijst wanneer dezelfde positie geen eigen kandidaten meer oplevert. De regressieproeven voor opruimen behandelen een Unicode-regelscheiding in commentaar, mogelijke Setup- en BDD-aanroepen en een .robot-bron met afwijkend hoofdlettergebruik.

De volgende run herstelde de completionproeven. De importcontrole vroeg een actie op voordat de nieuwe LibraryNotFound was verwerkt. De achtergebleven buffer verstoorde ook de diagramvergelijking. Na wachten op de melding en gegarandeerd sluiten van de fixture slaagde npm run verify met 98 Python-tests, 42 clienttests, vier Robot-proeven en 53 hosttests.

## Pakketproef 0.19.0

Broncommit 21c1ebd58f012d73278d4d14268186fdbd46ec7e. Start via `C:\Users\Mark Henneman\RobotClaude-Test\0.19.0-21c1ebd\Start.cmd`. Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1.

SHA-256

    8C9877E325351CCE75E57DBCF3618A6C6A090439BB51C57BF677DF9B71C5225E  RobotClaude-0.19.0.vsix
    92F6793ACAB362DE64210EF1D19340D1609BF882276451D429441EF9A2E4916F  robotframework_robotclaude-0.19.0-py3-none-any.whl
    4D96B905BEF7E8D7A9F1DB9E9E206ACF1D591F73BB63D99E1F02FA85244F2C3F  runtime-0.19.0.zip

Het pakket bevat de gecontroleerde bundel. Vijf Robot-tests, 52 geïnstalleerde hostproeven met de vier MVP-combinaties, de afzonderlijke statusproef zonder RobotCode en PARITY slaagden. De meetgrenzen zijn gehaald zonder time-outs. Bij dynamische of onbekende aanroepen blijft verwijderen beperkt. De proef met verwijdering vóór het bestandsevent behoudt het risico uit ADR 002.

Start.cmd opende tweemaal tests/demo.robot met een eigen profiel. Beide vensters zijn normaal gesloten. De map bleef in Restricted Mode. De editorproeven gebruikten de geïsoleerde testhost. De CLI draaide in PowerShell met de map en PATH uit de terminalinstellingen, buiten de geïntegreerde terminal. Beide hulpvormen waren gelijk en check imports . gaf complete true zonder bevindingen. Bij de schrijfproef op een kopie gaven alle vier varianten de verwachte tekst.

[Prestatiegrenzen](performance.md) met 30 warme metingen per route, tijden in ms.

| Project | Start | Quick Fix p95 per bron | Completion p95 per bron | Fix All p95 | Controle p95 | Host en kern (MiB) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| small | 4670 | 3.9 / 12.6 | 8.9 / 10.6 | 14.9 | 382.7 | 292 |
| large | 5827 | 13.7 / 4 | 8.5 / 12.7 | 93.3 | 450.4 | 297 |
