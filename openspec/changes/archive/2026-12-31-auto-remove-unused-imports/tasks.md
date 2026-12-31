# Taken

## 1. Afbakening

- [x] 1.1 Herhaal de vergelijking met RobotCode 2.9.0 in VS Code 1.151.1 inclusief opslaacties, optionele analyze en lint op een geïsoleerde suite. Noteer in docs/research/robotcode-overlap.md welke publieke functies herbruikbaar zijn en beperk eigen werk tot de resterende gevallen.
- [x] 1.2 Leg de aanvulling op ADR-003 in docs/decisions/ vast met alternatieven, voorbeeld van initialisatie en grenzen aan toestemming zonder preview.

## 2. Gedeelde analyse

- [x] 2.1 Test in robotclaude/usage.py de uitzondering per fysieke regel met twee opeenvolgende imports, witruimte, lege regel en gewoon commentaar. Vergelijk CLI-tekst, JSON, exitcode en diagram met dezelfde fixture en controleer bereikbaarheid en dekking.
- [x] 2.2 Lever via Project.request bewijs van gebruik per import. Test met npm run test:python meerdere keywords uit één bron, indirect gebruik, gewijzigde buffers, ambiguïteit en uitval. Controleer dat Project.check alleen leest.

## 3. Editor

- [x] 3.1 Voeg de vier keuzes aan package.json toe. Test standaard uit, mapisolatie, hoofdschakelaar, intrekken van lopende acties en handmatige preview in test/host/usage.cjs.
- [x] 3.2 Implementeer de gezamenlijke bewerking in src/review.ts. Bewijs in de host behoud van beschermde regels, CRLF, andere bestanden en exact herstel met één Undo.
- [x] 3.3 Test immediate na verwijderen van de laatste aanroep, bij een nieuwe import, tijdens typen, bij bronwijziging en na Undo/Redo zonder herhaling.
- [x] 3.4 Test beide opslagstanden met Ctrl+S, vertraging en focusverlies. Controleer schijfinhoud, tegengestelde opslagreden, time-out en Auto Save na Undo.

## 4. Oplevering

- [x] 4.1 Werk docs/user/configuration.md, docs/user/cli.md en docs/user/getting-started.md bij. Laat de gebruiker met twee imports en één uitzondering alle standen en Undo reproduceren. Beschrijf de hostproef in docs/developer/testing.md en controleer README, CHANGELOG, voorbeelden en links.
- [x] 4.2 Synchroniseer de vier versievermeldingen en draai npm run wheel, npm run runtime, npm run build, npm run test:python, npm run verify en npx --no-install openspec validate --all --strict. Toets docs/research/performance.md en leg resultaten vast.
- [x] 4.3 Volg docs/developer/releasing.md na npm run package. Test met pwsh -NoProfile -File scripts/demo.ps1, RobotCode en de CLI op dezelfde demo. Controleer Stop en Start.cmd in de blijvende geïsoleerde omgeving. Noteer pad, broncommit, SHA-256 van VSIX, wheel en runtime en testresultaten in docs/research/.

## Pakket en overdracht

[Resultaten en beperkingen](../../../../docs/research/auto-remove.md). Alle scenario’s gecontroleerd. Alle gevraagde changes zijn gereed. De AI-change blijft buiten de opdracht.
