## 1. Interactief diagram en Markdown-export

- [ ] 1.1 Bundel de lokale renderer. Test offline in een geïsoleerde host dat onbetrouwbare labels en onbekende berichten geen code, netwerkverkeer of ongewenste navigatie starten.
- [ ] 1.2 Implementeer zoom, verschuiven, filters, in- en uitklappen, herstel, padmarkering en navigatie. Controleer toetsenbordbediening en de juiste bronregel na verversen.
- [ ] 1.3 Exporteer Markdown via een opslagdialoog. Test renderbaarheid, legenda, beperkingen, relatieve paden, annuleren en overschrijven. Meet rendertijd en pakketgrootte met een grote fixture.
- [ ] 1.4 Beschrijf in `docs/user/dependencies.md` hoe een gefilterd importpad van suite naar library na export herkenbaar blijft. Herhaal de stappen in een schoon profiel.
- [ ] 1.5 Leg in `docs/developer/dependencies.md` de fixture en testopdracht vast waarmee reproduceerbaar blijkt dat een gefilterd importpad van suite naar library na export herkenbaar blijft.
- [ ] 1.6 Controleer README, CHANGELOG, voorbeelden en interne links. Leg blijvende keuzes met alternatieven en gevolgen vast in `docs/decisions/`.

## 2. Integratie

- [ ] 2.1 Voer `npm run verify`, `npm run package` en `npx --no-install openspec validate --all --strict` uit. Controleer de scenario’s met de geïnstalleerde VSIX naast RobotCode en noteer resultaten en beperkingen in `docs/research/dependencies.md`.
