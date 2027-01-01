## 1. Afbakening en Python

- [ ] 1.1 Controleer per ondersteunde RobotCode-versie de keywordboom, documentatie en CLI inclusief analyze en lint. Leg het verschil vast in docs/research/keyword-discovery.md.
- [ ] 1.2 Test bronstatus, uitsluitingen, gelijknamige bronnen en ontbrekende metadata in Python. Test vervolgens het wheel zonder editor op tekst, zoeken, lege treffers, JSON en het bestaande catalog-contract.
- [ ] 1.3 Documenteer en probeer `robotclaude keywords tests/demo.robot --search "Open Browser"` in docs/user/cli.md.

## 2. Editor en oplevering

- [ ] 2.1 Lever de zijbalk met zoeken, filters en vernieuwen. Test toetsenbordbediening, documentwissels, annuleren, import en Undo. Vergelijk beide protocolkanten en CLI met de editor op dezelfde demo.
- [ ] 2.2 Beschrijf zoeken en importeren in docs/user/getting-started.md en ontbrekende suggesties in docs/user/faq.md. Documenteer het protocol met een reproduceerbare vergelijking in docs/developer/keyword-explorer.md.
- [ ] 2.3 Controleer README, CHANGELOG, ADR's en links. Draai builds, Python-tests, verify, prestatieproeven en strikte OpenSpec-validatie.
- [ ] 2.4 Volg docs/developer/releasing.md voor pakket, hashes, demo en blijvende testmap. Herhaal CLI en gebruikersstappen na Stop en herstart via Start.cmd.

## Overdracht

Alleen gepland. Begin bij 1.1. De functionele proeven staan open. Bewaak vooral de grens met RobotCode en het verschil tussen onbekende en ontbrekende installaties.
