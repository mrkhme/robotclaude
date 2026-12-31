# Resource-imports herstellen vanuit aanroepen

## 1. Uitgangspunt en bewijs

- [x] 1.1 Controleer het bewijs van stap 3 en vergelijk RobotCode 2.9.0 in editor, basis-CLI en optionele analyse en lint. Leg de afbakening vast in docs/research/resource-repair.md.
- [x] 1.2 Meet bron, code en bereik van ResourceNotFound naast KeywordNotFound in suite en resource. Controleer dat argumentfouten geen actie opleveren.

## 2. Gedrag en regressies

- [x] 2.1 Test unieke namen, indirecte dekking, gelijke scores en nul treffers. Verifieer dat authentication.resource vier van vier namen kan verklaren voor oud.resource.
- [x] 2.2 Test Ctrl+. op de padcel met commentaar, CRLF en Undo. Weiger verlopen diagnoses, cycli, variabelenrisico en botsingen.
- [x] 2.3 Test Fix All met splitsing, extra import en twee onzekere paden. Controleer overslaan, annuleren, bufferwijziging tijdens preview en exact herstel met één Undo.
- [x] 2.4 Beschrijf in docs/user/getting-started.md de vervanging van oud.resource en de diff bij een splitsing. Herhaal het voorbeeld in een geïsoleerd profiel.
- [x] 2.5 Leg in docs/developer/resource-repair.md de fixture en reproductiestappen vast. Controleer dat herhaling het resultaat uit docs/research/resource-repair.md oplevert.
- [x] 2.6 Controleer README, CHANGELOG, interne links en docs/decisions/ op gevolgen. Leg blijvende keuzes met alternatieven vast of motiveer waarom aanpassing vervalt.

## 3. Gezamenlijke controle

- [x] 3.1 Bouw wheel, runtime en extensie. Voer npm run test:python en npm run verify uit en vergelijk de metingen met docs/research/performance.md.
- [x] 3.2 Volg na npm run package docs/developer/releasing.md. Bewaar VSIX, runtime en RobotCode met demo buiten Git onder %USERPROFILE%\\RobotClaude-Test\\<versie>-<commit>\\. Controleer demo.ps1, CLI op dezelfde demo, Stop en herstart via Start.cmd. Noteer commit, SHA-256 van VSIX, wheel en runtime en resultaten.
- [x] 3.3 Controleer elk scenario tegen het bewijs, noteer risico’s en hervatstap en draai npx --no-install openspec validate --all --strict.

## Overdracht

Zie [de diagnoseproef](../../../../docs/research/resource-repair.md). De expliciete keuze per regel is nodig bij gelijke scores. Controleer voor archivering de pakketmatrix, herstart en prestaties.

## Pakket en overdracht

[Resultaten en beperkingen](../../../../docs/research/resource-repair.md). Alle scenario’s gecontroleerd. Ga door met stap 5.
