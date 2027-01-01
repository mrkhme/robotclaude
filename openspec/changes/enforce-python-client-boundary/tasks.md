# Taken voor de Python-kern en minimale client

## 1. Uitgangssituatie

- [x] 1.1 Controleer de pakketproef van stap 12 en de status van ADR 008. Draai npm ci, npm run setup en npm run doctor. Herhaal de afbakening voor RobotCode 2.9.0 in de editor en met optionele analyze en lint op geïsoleerde fixtures. Leg bewijs vast in docs/research/robotcode-interfaces.md.
- [x] 1.2 Breng per variant in docs/research/python-product.md de resterende beslisregels in fix_cli.py, de Python-kern en vscode/src in kaart. Koppel bestaande tests aan de scenario’s en markeer ontbrekende dekking.

## 2. Python en zelfstandig wheel

- [x] 2.1 Breid python/tests/test_fix_cli.py en de domeintests gericht uit met ontbrekende, lege, foutieve en verlopen diagnose-invoer, UTF-16, meerdere doelen en herstel zonder melding. Controleer foutreden en ongewijzigde bytes bij geweigerde toepassing.
- [x] 2.2 Centraliseer resterende beslisregels in python/src/robotclaude achter Project.request. Behoud Project.check alleen-lezen. Test ook dat geen analyzer, library of variabelenbestand wordt uitgevoerd.
- [x] 2.3 Bouw met npm run wheel en test het geïnstalleerde wheel buiten de checkout in een tijdelijke project-.venv zonder editor. Controleer opdrachtpad, versie, status, check imports ., uitsluiting van .venv en alle vier varianten met diagnosefixtures. Vergelijk dry-run en --apply op kopieën, inclusief conflicten en keuzes.
- [x] 2.4 Documenteer in docs/user/cli.md installatie uit het lokale wheel en een herhaalbare --unused-proef. Beschrijf in docs/developer/testing.md de zelfstandige installatieproef en een verlopen stempel. Draai npm run test:python vóór editorintegratie.

## 3. Editor en vergelijking

- [x] 3.1 Beperk vscode/src tot runtime, invoer, interactie en toepassing. Test het protocol aan beide kanten, gescheiden runtimes, onbetrouwbare mappen en uitval. Leg vóór verwijdering van functionele TypeScript-tests per scenario de geslaagde Python-vervanging vast.
- [x] 3.2 Vergelijk in integration-tests/ de vier varianten met dezelfde CLI-invoer, inclusief dekking, conflicten, redenen en tekst. Test gewijzigde resourcebuffers tegen een opgeslagen kopie, late meldingen, annulering, CRLF, één Undo en Auto Save.
- [x] 3.3 Beschrijf de bufferproef in docs/user/getting-started.md en de vergelijking in docs/developer/testing.md. Controleer README, CHANGELOG, voorbeelden, ADR 007 en 008 en interne links.

## 4. Oplevering

- [ ] 4.1 Controleer alle vijf versieplaatsen. Bouw wheel, runtime en client met de npm-scripts. Draai npm run test:python en npm run verify. Toets docs/research/performance.md en noteer resultaten en resterende risico’s in docs/research/python-product.md.
- [ ] 4.2 Volg docs/developer/releasing.md vanaf een schone broncommit met npm run package en pwsh -NoProfile -File scripts/demo.ps1. Test CLI en VSIX met RobotCode op dezelfde demo, Stop en herstart via %USERPROFILE%\RobotClaude-Test\<versie>-<commit>\Start.cmd. Noteer volledig pad, broncommit en SHA-256 van VSIX, wheel en runtime.
- [ ] 4.3 Herhaal de gebruikersstappen, koppel elk scenario aan bewijs en valideer met npx --no-install openspec validate --all --strict. Synchroniseer en archiveer pas na volledige verificatie.

## Overdracht

De zelfstandige venv-proef, npm run verify (101 Python, 42 TypeScript, 53 host) en PARITY zijn geslaagd. Zie [bewijs en beperkingen](../../../docs/research/python-product.md). Ga verder met de pakketproef en prestatiecontrole bij 4.1. Publicatie en installatie vanaf PyPI vallen onder stappen 13 en 14.
