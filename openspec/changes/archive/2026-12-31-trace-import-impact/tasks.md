## 1. Impactanalyse

- [x] 1.0 Controleer de [voorgangers](proposal.md#impact). Vergelijk impact in beide richtingen per ondersteunde RobotCode-versie in de editor en de CLI inclusief optionele onderdelen. Leg de proef, hergebruik en resterende scope vast in `docs/research/dependencies.md`.

- [x] 1.1 Bouw de omgekeerde index in de kern op de graaf uit 11a. Test beide richtingen, twee routes naar dezelfde suite, een cyclus en nul bekende gebruikers bij beperkte dekking. Test ook een onopgeslagen tussenstap en een vervallen start-ID bij procesherstart.
- [x] 1.2 Voeg opdrachten voor de actieve editor, Explorer en librarykeuze toe. Test multiselect en een recursieve map met een gebruiker buiten die map.
- [x] 1.3 Controleer in de geïsoleerde host dat beide richtingen dezelfde importpijlen behouden en gedeelde suites één keer meetellen.
- [x] 1.4 Beschrijf in `docs/user/dependencies.md` hoe twee suites via verschillende paden van één library afhangen. Herhaal de stappen in een schoon profiel.
- [x] 1.5 Leg in `docs/developer/dependencies.md` de fixture en testopdracht vast waarmee reproduceerbaar blijkt dat twee suites via verschillende paden van één library afhangen.
- [x] 1.6 Controleer README, CHANGELOG, voorbeelden en interne links. Leg blijvende keuzes met alternatieven en gevolgen vast in `docs/decisions/`.

## 2. Integratie

- [x] 2.1 Voer `npm run verify`, `npm run package` en `npx --no-install openspec validate --all --strict` uit. Controleer de scenario’s met de geïnstalleerde VSIX naast RobotCode en noteer resultaten en beperkingen in `docs/research/dependencies.md`. Bewaar de geteste combinatie met runtime en wheel volgens [AGENTS.md](../../../../AGENTS.md#definition-of-done). Herstart via `Start.cmd` en controleer de bestaande CLI op dezelfde demo.

## Voortgang 0.9.0

De [pakketproef](../../../../docs/research/dependencies.md#pakketproef-090) omvat de gezamenlijke host, de afzonderlijke routes, de CLI en herstart. De [ontwikkelproef](../../../../docs/developer/dependencies.md) beschrijft welke controles een testdubbel gebruiken. De interactieve weergave van 11d bevat ook de Mermaid-bron. De dekking blijft beperkt tot lokale statische imports.
