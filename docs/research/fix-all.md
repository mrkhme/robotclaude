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
