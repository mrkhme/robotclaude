# Externe keywords ontdekken vóór installatie

## 1. Uitgangspunt en bewijs

- [x] 1.1 Controleer het bewijs van stap 4 en vergelijk RobotCode 2.9.0 in editor, basis-CLI en optionele analyse en lint. Leg de afbakening vast in docs/research/external-keywords.md.
- [x] 1.2 Controleer pakketkoppeling, versie, bron en distributierechten voor alle drie de libraries. Documenteer eventuele blokkades per library.

## 2. Gedrag en regressies

- [x] 2.1 Maak reproduceerbare referentiegegevens. Test integriteit, verkeerde versie en beschadigde invoer en behoud onafhankelijke lokale bronnen.
- [x] 2.2 Test zoeken op naam en prefix, gelijke namen, lokale voorrang en het verschil tussen afwezig en onbekend zonder manifest of uv.
- [x] 2.3 Controleer offline in de host dat referenties geen import via Quick Fix, aanvullen of Fix All geven. Vergelijk project, lockfiles en externe omgeving voor en na de proef.
- [x] 2.4 Beschrijf in docs/user/getting-started.md New Browser en de status van robotframework-browser zonder lokale installatie. Herhaal het voorbeeld in een geïsoleerd profiel.
- [x] 2.5 Leg in docs/developer/external-keywords.md de fixture en reproductiestappen vast. Controleer dat herhaling het resultaat uit docs/research/external-keywords.md oplevert.
- [x] 2.6 Controleer README, CHANGELOG, interne links en docs/decisions/ op gevolgen. Leg blijvende keuzes met alternatieven vast of motiveer waarom aanpassing vervalt.

## 3. Gezamenlijke controle

- [x] 3.1 Bouw wheel, runtime en extensie. Voer npm run test:python en npm run verify uit en vergelijk de metingen met docs/research/performance.md.
- [x] 3.2 Volg na npm run package docs/developer/releasing.md. Bewaar VSIX, runtime en RobotCode met demo buiten Git onder %USERPROFILE%\\RobotClaude-Test\\<versie>-<commit>\\. Controleer demo.ps1, CLI op dezelfde demo, Stop en herstart via Start.cmd. Noteer commit, SHA-256 van VSIX, wheel en runtime en resultaten.
- [x] 3.3 Controleer elk scenario tegen het bewijs, noteer risico’s en hervatstap en draai npx --no-install openspec validate --all --strict.

## Hervatten

Stappen 1–4 gearchiveerd. [Bronnen en proeven](../../../../docs/research/external-keywords.md). Referenties blijven informatief. Controleer pakket en prestaties. Daarna volgt auto-remove-unused-imports. suggest-keywords-with-ai blijft buiten de opdracht.

## Pakket en overdracht

[Resultaten en beperkingen](../../../../docs/research/external-keywords.md). Alle scenario’s gecontroleerd. Ga door met automatisch verwijderen van ongebruikte imports.
