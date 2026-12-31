# Taken

## 1. Volledige graaf

- [x] 1.1 Vergelijk RobotCode 2.9.0 en optionele CLI opnieuw in docs/research/project-graph.md. Controleer de beschikbare ingangen en hergebruik de projectanalyse.
- [x] 1.2 Vervang in package.json en src/dependencies.ts de ingangen door Create dependency graph. Bewijs in test/host/dependencies.cjs dat iedere selectie ook onafhankelijke suites omvat en het document opent. Werk docs/user/dependencies.md bij.
- [x] 1.3 Controleer standaardpad, ingestelde map, gewijzigde buffers, links, labels en bestaande uitvoer met unittests en hostproeven. Werk docs/user/configuration.md en docs/decisions/dependencies.md bij.
- [x] 1.4 Verwijder de webview en de renderer uit de build en pas scripts/check.ps1 aan. Controleer README, CHANGELOG, docs/developer/dependencies.md, docs/developer/releasing.md, snelstart en verwijzingen.

## 2. Integratie

- [x] 2.1 Synchroniseer de vier versies, draai npm run verify en valideer OpenSpec strikt.
- [x] 2.2 Test geïnstalleerd pakket, projectgraaf, prestatiegrenzen, demo, CLI en Start.cmd na afsluiten. Noteer paden en hashes in docs/research/project-graph.md.

Verify geslaagd met 60 Python-tests, 43 unittests en 46 hosttests. OpenSpec strikt 17/17. De [pakketproef](../../../../docs/research/project-graph.md) slaagde inclusief de herhaalde prestatiemeting na een time-out. De gekozen Markdown-viewer bepaalt de renderlimiet.
