# Fix All Missing Imports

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
