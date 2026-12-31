## 1. Mermaid-projectoverzicht

- [x] 1.0 Controleer de [voorgangers](proposal.md#impact). Vergelijk projectoverzicht en cycli per ondersteunde RobotCode-versie in de editor en de CLI inclusief optionele onderdelen. Leg de proef, hergebruik en resterende scope vast in `docs/research/dependencies.md`.

- [x] 1.1 Ontsluit in de kern de inventaris van `Project` en de bestaande importregels zonder een tweede scan of verplichte gebruikscontrole. Test gewijzigde buffers, mapisolatie, gelijknamige bestanden, losse resources en regressies in de importcontrole. Test padontsnapping, een onbetrouwbare map, ontbrekende runtime en bronwijziging tijdens de aanvraag.
- [x] 1.2 Genereer stabiele Mermaid met legenda. Test gedeelde bronnen, zelflussen, een cyclus met een inkomende pijl, een lange keten en onopgeloste doelen.
- [x] 1.3 Open het projectoverzicht op verzoek. Controleer in de geïsoleerde host zonder netwerk dat bronbestanden intact blijven en onvolledige dekking zichtbaar is.
- [x] 1.4 Beschrijf in `docs/user/dependencies.md` hoe twee suites via Common.resource naar Collections leiden. Herhaal de stappen in een schoon profiel.
- [x] 1.5 Leg in `docs/developer/dependencies.md` de fixture en testopdracht vast waarmee reproduceerbaar blijkt dat twee suites via Common.resource naar Collections leiden.
- [x] 1.6 Controleer README, CHANGELOG, voorbeelden en interne links. Leg blijvende keuzes met alternatieven en gevolgen vast in `docs/decisions/`.

## 2. Integratie

- [x] 2.1 Voer `npm run verify`, `npm run package` en `npx --no-install openspec validate --all --strict` uit. Controleer de scenario’s met de geïnstalleerde VSIX naast RobotCode en noteer resultaten en beperkingen in `docs/research/dependencies.md`. Bewaar de geteste combinatie met runtime en wheel volgens [AGENTS.md](../../../../AGENTS.md#definition-of-done). Herstart via `Start.cmd` en controleer de bestaande CLI op dezelfde demo.

## Voortgang 0.9.0

De [pakketproef](../../../../docs/research/dependencies.md#pakketproef-090) omvat de gezamenlijke host, de afzonderlijke routes, de CLI en herstart. De [ontwikkelproef](../../../../docs/developer/dependencies.md) beschrijft welke controles een testdubbel gebruiken. De interactieve weergave van 11d bevat ook de Mermaid-bron. De dekking blijft beperkt tot lokale statische imports.
