## 1. Mogelijk ongebruikte imports en resources

- [ ] 1.1 Bereken bereikbaarheid vóór filtering. Test een losse cyclus, een weggefilterde gebruiker en een ontbrekende import die een pad kan verbergen.
- [ ] 1.2 Koppel actuele importbevindingen aan pijlen. Test onzekerheid, stapeling met cyclusmarkering en het uitblijven van gebruikscontrole bij uitgeschakelde instelling.
- [ ] 1.3 Controleer in de geïsoleerde host legenda, uitschakelen en verversen na bewerking zonder automatische bronwijzigingen.
- [ ] 1.4 Beschrijf in `docs/user/dependencies.md` hoe een losse resourcegroep en een import zonder gevonden gebruik verschillende markeringen krijgen. Herhaal de stappen in een schoon profiel.
- [ ] 1.5 Leg in `docs/developer/dependencies.md` de fixture en testopdracht vast waarmee reproduceerbaar blijkt dat een losse resourcegroep en een import zonder gevonden gebruik verschillende markeringen krijgen.
- [ ] 1.6 Controleer README, CHANGELOG, voorbeelden en interne links. Leg blijvende keuzes met alternatieven en gevolgen vast in `docs/decisions/`.

## 2. Integratie

- [ ] 2.1 Voer `npm run verify`, `npm run package` en `npx --no-install openspec validate --all --strict` uit. Controleer de scenario’s met de geïnstalleerde VSIX naast RobotCode en noteer resultaten en beperkingen in `docs/research/dependencies.md`.
