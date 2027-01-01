# Uitvoering

## 1. Afbakening

- [x] 1.1 Controleer voorgangers, de ondersteunde RobotCode-editor, CLI, optionele analyzer en Robocop opnieuw. Leg in docs/research/project-graph.md vast welke export ontbreekt. Controleer ook bestaande overlap bij de refactor.

## 2. Python en publieke CLI

- [x] 2.1 Test in python/tests/test_graph.py en implementeer project, bestand, meerdere startpunten, recursieve mappen, vijf dieptes, grenzen, cycli, filters en projectbrede waarschuwingen. Vervang de omgekeerde analyse door expliciete afwijzing in CLI en protocol.
- [x] 2.2 Test en implementeer drie niveaus, mappen, herkenbare typen, naamconflicten en veilige labels in MD en MMD. Controleer gedeelde bronnen, losse bestanden, cycli en beide vormen met een Mermaid-renderer.
- [x] 2.3 Test en implementeer statische tellingen met vijfmaal New Browser, zeven unieke namen, gelijke aantallen, aliases, indirecte en ambigue bronnen, lussen en ongeldige limieten.
- [x] 2.4 Lever CLI en protocol met de opties uit design.md. Test stdout, stderr, exitcodes, JSON en bestaande voorwaartse selectie. Bouw het wheel en voer het voorbeeld uit docs/user/cli.md op een fixture met tests/shopping uit zonder editor vóór de clientintegratie.

## 3. VS Code

- [x] 3.1 Implementeer en test in vscode/tests/unit/dependencies.test.ts de Explorer- en editoringang, drie submenu’s met vijf dieptes, beide paletkeuzes, annuleren en de instructie bij ontbrekend project. Controleer meerdere projectmappen.
- [x] 3.2 Verbind de zeven instellingen en test de protocolgrens, veilige opslag, mapaanmaak, tijdstempelbotsingen, onopgeslagen buffers, links, verouderde analyse en handmatig gewijzigde MD- en MMD-doelen.
- [x] 3.3 Vergelijk in integration-tests/host/dependencies.cjs de CLI en editor op gelijke invoer voor de drie niveaus, alle dieptes en beide formaten. Meet een groot project volgens docs/research/performance.md.

## 4. Documentatie en oplevering

- [x] 4.1 Werk docs/user/dependencies.md, configuration.md, cli.md en getting-started.md bij. Controleer project via tweemaal Enter en één suite via Keywords met diepte 2, inclusief verwachte namen, uitsluitingen en migratie van oude opdrachten.
- [x] 4.2 Beschrijf in docs/developer/releasing.md hoe dezelfde fixture via CLI en editor wordt vergeleken. Controleer README, CHANGELOG, ADR’s, versies, roadmap, verwijzingen en verwijder bij synchronisatie de achterhaalde doeltekst van import-impact.
- [x] 4.3 Voer setup, doctor, wheel, runtime, build, test:python, verify, strikte OpenSpec-validatie en package uit volgens AGENTS.md. Bewaar VSIX, wheel en runtime met broncommit en SHA-256. Test scripts/demo.ps1, CLI, Stop en herstart via Start.cmd in het blijvende geïsoleerde profiel. Noteer pad, resultaten en risico’s in docs/research/project-graph.md.

## Overdracht

De CLI-proef met tests/shopping en de isolatieproef met Mermaid zijn geslaagd. Zie [onderzoek](../../../../docs/research/project-graph.md). De editor en CLI gaven gelijke diagrammen in de 30 combinaties. De [pakketproef](../../../../docs/research/project-graph.md#pakketproef-0200) van 3c015a7 slaagde inclusief de herstart en twee prestatiereeksen. Gebruik deze versie. De eerdere proefversie a503ced overschreed de grens voor Fix All. De drie hoofdspecificaties zijn bijgewerkt. De vervallen eis en doeltekst van import-impact zijn verwijderd. Volg voor het vervolg de roadmap.
