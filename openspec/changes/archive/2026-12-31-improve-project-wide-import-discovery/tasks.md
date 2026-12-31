# Betrouwbare bronkeuze in het hele project

## 1. Uitgangspunt en bewijs

- [x] 1.1 Controleer de pakketproef van 0.9.0 en vergelijk RobotCode 2.9.0 in editor, basis-CLI en optionele analyse en lint. Leg de afbakening vast in docs/research/project-imports.md.
- [x] 1.2 Reproduceer in de host de diepe import met en zonder oud pad of onbekende library. Noteer per route de diagnose en afwijsreden.

## 2. Gedrag en regressies

- [x] 2.1 Deel de geldigheidscontrole tussen index en padbewerking. Test .robot met Keywords, Test Cases en Tasks en weiger ongeldige, private en uitgesloten bronnen.
- [x] 2.2 Verwerk buffer- en bestandswijzigingen. Test rolwisseling, verplaatsen, cycli, indirecte imports en een onafhankelijke veilige kandidaat naast een geblokkeerde keten.
- [x] 2.3 Toets Ctrl+., Ctrl+Space en Fix All met Undo vanuit tests/login.robot en other/sub/caller.resource naar resource/n1/s1/login.resource.
- [x] 2.4 Beschrijf in docs/user/getting-started.md het relatieve pad naar de gesloten login.resource vanuit beide documenten. Herhaal het voorbeeld in een geïsoleerd profiel.
- [x] 2.5 Leg in docs/developer/project-imports.md de fixture en reproductiestappen vast. Controleer dat herhaling het resultaat uit docs/research/project-imports.md oplevert.
- [x] 2.6 Controleer README, CHANGELOG, interne links en docs/decisions/ op gevolgen. Leg blijvende keuzes met alternatieven vast of motiveer waarom aanpassing vervalt.

## 3. Gezamenlijke controle

- [x] 3.1 Bouw wheel, runtime en extensie. Voer npm run test:python en npm run verify uit en vergelijk de metingen met docs/research/performance.md.
- [x] 3.2 Volg na npm run package docs/developer/releasing.md. Bewaar VSIX, runtime en RobotCode met demo buiten Git onder %USERPROFILE%\\RobotClaude-Test\\<versie>-<commit>\\. Controleer demo.ps1, CLI op dezelfde demo, Stop en herstart via Start.cmd. Noteer commit, SHA-256 van VSIX, wheel en runtime en resultaten.
- [x] 3.3 Controleer elk scenario tegen het bewijs, noteer risico’s en hervatstap en draai npx --no-install openspec validate --all --strict.

## Overdracht

Zie [de nulmeting en regressies](../../../../docs/research/project-imports.md). Na de gerichte proeven slaagden 49 Python-tests. Alle vijf scenario’s zijn gedekt door de indexproeven en de geïnstalleerde matrix. Pakket en prestaties geslaagd. Ga door met stap 2.
