## 1. Mermaid-projectoverzicht

- [ ] 1.1 Splits de lokale scan en importregels af. Test gewijzigde buffers, mapisolatie, gelijknamige bestanden, losse resources en regressies in de importcontrole.
- [ ] 1.2 Genereer stabiele Mermaid met legenda. Test gedeelde bronnen, zelflussen, een cyclus met een inkomende pijl, een lange keten en onopgeloste doelen.
- [ ] 1.3 Open het projectoverzicht op verzoek. Controleer in de geïsoleerde host zonder netwerk dat bronbestanden intact blijven en onvolledige dekking zichtbaar is.
- [ ] 1.4 Beschrijf in `docs/user/dependencies.md` hoe twee suites via Common.resource naar Collections leiden. Herhaal de stappen in een schoon profiel.
- [ ] 1.5 Leg in `docs/developer/dependencies.md` de fixture en testopdracht vast waarmee reproduceerbaar blijkt dat twee suites via Common.resource naar Collections leiden.
- [ ] 1.6 Controleer README, CHANGELOG, voorbeelden en interne links. Leg blijvende keuzes met alternatieven en gevolgen vast in `docs/decisions/`.

## 2. Integratie

- [ ] 2.1 Voer `npm run verify`, `npm run package` en `npx --no-install openspec validate --all --strict` uit. Controleer de scenario’s met de geïnstalleerde VSIX naast RobotCode en noteer resultaten en beperkingen in `docs/research/dependencies.md`.
