# Taken voor gezamenlijk importherstel

## 1. Uitgangssituatie

- [x] 1.1 Controleer de voorgangers uit [het voorstel](proposal.md) en draai npm ci, npm run setup en npm run doctor. Herhaal met RobotCode 2.9.0 de editor- en CLI-proef inclusief analyze en lint. Leg de afbakening per opdracht vast in docs/research/robotcode-overlap.md.
- [x] 1.2 Reproduceer in integration-tests/host/fixAll.cjs en integration-tests/host/repair.cjs het voortijdig stoppen na padherstel en de ontbrekende uitleg bij conflicten. Noteer de beginsituatie in docs/research/fix-all.md.

## 2. Bronkeuze

- [x] 2.1 Deel de telling van unieke namen tussen python/src/robotclaude/actions.py en python/src/robotclaude/repair.py. Test herhaling, indirecte treffers en 2/2 tegenover 1/2 in python/tests/test_domain_batch.py.
- [x] 2.2 Toon dekking en conflictredenen via vscode/src/selectImports.ts en vscode/src/repair.ts. Test kiezen, teruggaan, overslaan, Escape en onafhankelijke imports in integration-tests/host/fixAll.cjs. Controleer de losse Ctrl+.-acties in integration-tests/host/fixes.cjs.
- [x] 2.3 Beschrijf het Login/Logout-voorbeeld in docs/user/auto-import.md en de reproduceerbare conflictproef in docs/developer/fix-all.md.

## 3. Eén voorstel voor alle wijzigingen

- [x] 3.1 Combineer in de Python-kern padherstel en aanvullen zonder vroege terugkeer. Test verplaatsing, splitsing, dubbelingen en cycli in python/tests/test_repair.py.
- [x] 3.2 Test en implementeer verwijdering van verdwenen statische resources met resterende onbekende aanroepen. Behoud overgeslagen, onleesbare, dynamische en uitgesloten regels. Test ontbrekende libraries met bewezen afwezig, mogelijk en onbekend gebruik.
- [x] 3.3 Beoordeel ongebruikte imports na het voorgestelde herstel. Test indirect gebruik, uitzonderingscommentaar, onzekere analyse en de vier afzonderlijke resultaten op dezelfde fixture in python/tests/.
- [x] 3.4 Documenteer behouden en verwijderde regels in docs/user/configuration.md en de bijbehorende fixtures in docs/developer/resource-repair.md.

- [x] 3.5 Test vóór editorintegratie de vier CLI-varianten op dezelfde opgeslagen demo zonder VS Code. Vergelijk voorstellen en --apply op kopieën, inclusief bronkeuze en conflicten. Documenteer voorbeelden in docs/user/cli.md.

## 4. Editor en gebruikersproef

- [x] 4.1 Registreer de vier opdrachten in vscode/package.json en vscode/src/fixAll.ts met behoud van robotclaude.fixAll. Test palet, submenu, uitgeschakelde achtergrondcontrole en de eenmalige analyse in de geïsoleerde host.
- [x] 4.2 Valideer het volledige voorstel opnieuw vóór één bewerking. Test gewijzigde buffers, teruggekeerde bestanden, annulering, commentaar, CRLF, Undo en aansluitende Auto Save in integration-tests/host/.
- [x] 4.3 Beschrijf de vier resultaten en één Undo in docs/user/getting-started.md en de hostproef in docs/developer/testing.md. Controleer README, CHANGELOG, voorbeelden, interne links en eventuele besluiten in docs/decisions/.

- [x] 4.4 Zet in vscode/package.json en de terugvalwaarden alleen `unusedImports.enabled` standaard aan. Houd `unusedImports.autoRemove` op `off`. Test in een schoon profiel dat ongebruikte imports bij openen en na de laatste aanroep gemarkeerd blijven zonder verwijdering na de typestop, Auto Save of handmatig opslaan. Test expliciete voorkeuren `false`, `immediate`, beide opslagmodi en ongeldige waarden. Controleer de demo en documenteer beide standaardwaarden in docs/user/configuration.md en CHANGELOG.md.

## 5. Integratie en pakketproef

- [ ] 5.1 Controleer gelijke versies in de vier manifesten en bouw met npm run wheel, npm run runtime en npm run build. Draai npm run test:python en npm run verify. Leg metingen tegen docs/research/performance.md en resterende risico’s vast in docs/research/fix-all.md.
- [ ] 5.2 Volg docs/developer/releasing.md vanaf een schone broncommit met npm run package en pwsh -NoProfile -File scripts/demo.ps1. Test de VSIX met RobotCode en de CLI op dezelfde demo, met schrijfproeven op kopieën. Controleer Stop en herstart via %USERPROFILE%\RobotClaude-Test\<versie>-<commit>\Start.cmd. Noteer startpad, broncommit, SHA-256 van VSIX, wheel en runtime en resultaten.
- [ ] 5.3 Herhaal de gebruikersproef, toets alle scenario’s en draai npx --no-install openspec validate --all --strict. Noteer de bewijsplaatsen en eventueel nog open werk.

## Overdracht

De implementatie en npm run verify zijn geslaagd. Vervolg met de pakketproef en prestatiemeting van 5.1–5.3. Controleer vooral de volledigheid van librarygegevens en veroudering tijdens bronkeuze. Synchroniseer en archiveer pas na volledige verificatie.
