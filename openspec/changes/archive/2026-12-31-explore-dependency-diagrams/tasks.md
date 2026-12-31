## 1. Interactief diagram en Markdown-export

- [x] 1.0 Controleer de [voorgangers](proposal.md#impact). Vergelijk diagraminteractie en export per ondersteunde RobotCode-versie in de editor en de CLI inclusief optionele onderdelen. Leg de proef, hergebruik en resterende scope vast in `docs/research/dependencies.md`.

- [x] 1.1 Bundel de lokale renderer. Test offline in een geïsoleerde host dat onbetrouwbare labels en onbekende berichten geen code, netwerkverkeer of ongewenste navigatie starten.
- [x] 1.2 Implementeer zoom, verschuiven, filters, in- en uitklappen, herstel, padmarkering en navigatie. Controleer toetsenbordbediening en de juiste bronregel na verversen. Test vervallen ID’s, uitval en herstart van de kern tussen selectie, navigatie en export. Controleer dat filters de impact uit 11b en bereikbaarheid uit 11c niet herberekenen.
- [x] 1.3 Exporteer Markdown via een opslagdialoog. Test renderbaarheid, legenda, beperkingen, relatieve paden, annuleren en overschrijven. Meet rendertijd en pakketgrootte met een grote fixture.
- [x] 1.4 Beschrijf in `docs/user/dependencies.md` hoe een gefilterd importpad van suite naar library na export herkenbaar blijft. Herhaal de stappen in een schoon profiel.
- [x] 1.5 Leg in `docs/developer/dependencies.md` de fixture en testopdracht vast waarmee reproduceerbaar blijkt dat een gefilterd importpad van suite naar library na export herkenbaar blijft.
- [x] 1.6 Controleer README, CHANGELOG, voorbeelden en interne links. Leg blijvende keuzes met alternatieven en gevolgen vast in `docs/decisions/`.

## 2. Integratie

- [x] 2.1 Voer `npm run verify`, `npm run package` en `npx --no-install openspec validate --all --strict` uit. Controleer de scenario’s met de geïnstalleerde VSIX naast RobotCode en noteer resultaten en beperkingen in `docs/research/dependencies.md`. Bewaar de geteste combinatie met runtime en wheel volgens [AGENTS.md](../../../../AGENTS.md#definition-of-done). Herstart via `Start.cmd` en controleer de bestaande CLI op dezelfde demo.

## Voortgang 0.9.0

Zie de [pakketproef](../../../../docs/research/dependencies.md#pakketproef-090) en [interactie](../../../../docs/research/dependencies.md#interactie-in-een-apart-profiel). De [ontwikkelproef](../../../../docs/developer/dependencies.md) onderscheidt host en testdubbel. Alleen statische lokale imports vallen binnen de analyse. Buiten VS Code kan de weergave verschillen.
