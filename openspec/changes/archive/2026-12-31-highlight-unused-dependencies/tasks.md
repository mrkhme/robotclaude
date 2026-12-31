## 1. Mogelijk ongebruikte imports en resources

- [x] 1.0 Controleer de [voorgangers](proposal.md#impact). Vergelijk gebruik per import en bereikbaarheid per ondersteunde RobotCode-versie in de editor en de CLI inclusief optionele onderdelen. Leg de proef, hergebruik en resterende scope vast in `docs/research/dependencies.md`.

- [x] 1.1 Bereken bereikbaarheid vóór filtering. Test een losse cyclus, een weggefilterde gebruiker en een ontbrekende import die een pad kan verbergen.
- [x] 1.2 Koppel actuele importbevindingen aan pijlen. Test onzekerheid, stapeling met cyclusmarkering en het uitblijven van gebruikscontrole bij uitgeschakelde instelling. Vergelijk na opslaan met `robotclaude check imports . --format json` en test wisselen van de catalogus terwijl de aanvraag loopt.
- [x] 1.3 Controleer in de geïsoleerde host legenda, uitschakelen en verversen na bewerking zonder automatische bronwijzigingen.
- [x] 1.4 Beschrijf in `docs/user/dependencies.md` hoe een losse resourcegroep en een import zonder gevonden gebruik verschillende markeringen krijgen. Herhaal de stappen in een schoon profiel.
- [x] 1.5 Leg in `docs/developer/dependencies.md` de fixture en testopdracht vast waarmee reproduceerbaar blijkt dat een losse resourcegroep en een import zonder gevonden gebruik verschillende markeringen krijgen.
- [x] 1.6 Controleer README, CHANGELOG, voorbeelden en interne links. Leg blijvende keuzes met alternatieven en gevolgen vast in `docs/decisions/`.

## 2. Integratie

- [x] 2.1 Voer `npm run verify`, `npm run package` en `npx --no-install openspec validate --all --strict` uit. Controleer de scenario’s met de geïnstalleerde VSIX naast RobotCode en noteer resultaten en beperkingen in `docs/research/dependencies.md`. Bewaar de geteste combinatie met runtime en wheel volgens [AGENTS.md](../../../../AGENTS.md#definition-of-done). Herstart via `Start.cmd` en controleer de bestaande CLI op dezelfde demo.

## Voortgang 0.9.0

Zie de [pakketproef](../../../../docs/research/dependencies.md#pakketproef-090) en [interactie](../../../../docs/research/dependencies.md#interactie-in-een-apart-profiel). De [ontwikkelproef](../../../../docs/developer/dependencies.md) onderscheidt host en testdubbel. Alleen statische lokale imports vallen binnen de analyse. Buiten VS Code kan de weergave verschillen.
