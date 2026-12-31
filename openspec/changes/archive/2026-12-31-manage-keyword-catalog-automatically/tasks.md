# Automatische catalogus buiten het project

## 1. Uitgangspunt en bewijs

- [x] 1.1 Controleer het bewijs van stap 2 en vergelijk RobotCode 2.9.0 in editor, basis-CLI en optionele analyse en lint. Leg de afbakening vast in docs/research/automatic-catalog.md.
- [x] 1.2 Vertaal de besluiten van stap 2 naar toegestane bronnen. Vergelijk de publieke standaardnamen met een gecontroleerde 7.5.1-referentie en verklaar dynamische uitzonderingen.

## 2. Gedrag en regressies

- [x] 2.1 Test zonder configuratie Log en Append To List, vereiste initialisatie en expliciete Libdoc-voorrang. Controleer met een testdubbel dat geen librarycode start.
- [x] 2.2 Test de cache buiten het project bij twee interpreters, pakketupdate, beschadiging en handmatig vernieuwen. Vergelijk de projectbestanden voor en na de proef.
- [x] 2.3 Vergelijk status, importacties en CLI-bevindingen op dezelfde demo. Test een verouderde keuze, ontbrekende omgeving en herstart zonder netwerk.
- [x] 2.4 Beschrijf in docs/user/getting-started.md Collections zonder JSON en het handmatig vernieuwen van de catalogus. Herhaal het voorbeeld in een geïsoleerd profiel.
- [x] 2.5 Leg in docs/developer/automatic-catalog.md de fixture en reproductiestappen vast. Controleer dat herhaling het resultaat uit docs/research/automatic-catalog.md oplevert.
- [x] 2.6 Controleer README, CHANGELOG, interne links en docs/decisions/ op gevolgen. Leg blijvende keuzes met alternatieven vast of motiveer waarom aanpassing vervalt.

## 3. Gezamenlijke controle

- [x] 3.1 Bouw wheel, runtime en extensie. Voer npm run test:python en npm run verify uit en vergelijk de metingen met docs/research/performance.md.
- [x] 3.2 Volg na npm run package docs/developer/releasing.md. Bewaar VSIX, runtime en RobotCode met demo buiten Git onder %USERPROFILE%\\RobotClaude-Test\\<versie>-<commit>\\. Controleer demo.ps1, CLI op dezelfde demo, Stop en herstart via Start.cmd. Noteer commit, SHA-256 van VSIX, wheel en runtime en resultaten.
- [x] 3.3 Controleer elk scenario tegen het bewijs, noteer risico’s en hervatstap en draai npx --no-install openspec validate --all --strict.

## Voortgang

De [vergelijking](../../../../docs/research/automatic-catalog.md) en de [herhaalstappen](../../../../docs/developer/automatic-catalog.md) beschrijven de gecontroleerde bronnen. De host weigerde de oude Quick Fix na handmatig vernieuwen en kon daarna Collections invoegen en herstellen. Bij Append To kwam ook OperatingSystem in beeld. Sorteer de expliciete keuze vóór automatische bronnen. Controleer bij de pakketproef de herstart en de CLI op dezelfde demo.

## Pakket en overdracht

[Resultaten en beperkingen](../../../../docs/research/automatic-catalog.md). Alle scenario’s gecontroleerd. Ga door met stap 4.
