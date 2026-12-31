# Eén Python-kern voor RobotClaude

## Why

Dezelfde importcontrole moet in de editor, terminal en CI dezelfde uitkomst geven. Met één refactorrun vóór conversie en diagrammen voorkomen we dat nieuwe functies twee implementaties krijgen.

## What Changes

- Voer [item 12](../../../../roadmap.md#gedeelde-kern-en-testomgeving) uit als één samenhangende migratie met afzonderlijk toetsbare stappen. Behoud de geteste 0.7.0 als terugweg.
- Vergelijk per ondersteunde versie eerst het [editorgedrag van RobotCode](https://robotcode.io/guides/vscode/writing-code/) en de [optionele CLI-analyse](https://robotcode.io/guides/cli/analyzing-code/). Laat onbekende keywords, argumentfouten, mislukte of dubbele imports en aanvullen van zichtbare definities bij RobotCode. De lokale basisinstallatie zonder `analyze` bewijst geen ontbrekende functie.
- Migreer alleen aanvullend gedrag. Begin met mogelijk ongebruikte imports inclusief indirect gebruik en onzekerheid. Volg met bronkeuze voor ontbrekende imports, gecombineerd aanvullen en gezamenlijk herstel. Lever bij overlap een verwijzing of publieke integratie en bewijs gelijkwaardig gedrag vóór omschakeling.
- Lever `robotframework-robotclaude` als lokaal installeerbaar wheel met `robotclaude check imports`, gedeelde projectinstellingen, tekst en JSON. De CLI controleert uitsluitend. Bewerkingen blijven in de editor.
- Laat de extensie de kern in een eigen geïsoleerde omgeving gebruiken. **BREAKING** Na migratie vereisen de aanvullende functies een passende beheerde runtime. Bied expliciete lokale installatie, diagnose en herstel. Behoud bestaande instellingen en de statusopdracht.
- Werk roadmap, actieve changes, specificaties, projectinstructies en bestaande documentatie bij. Lever dezelfde demo via `Start.cmd` en CLI op. Geen publicatie.

## Capabilities

### New Capabilities

- `shared-analysis` regelt één analyse voor beide interfaces, configuratie, runtime en veilige omschakeling.
- `import-check-cli` regelt de alleen-lezen terminalcontrole en het CI-contract.

### Modified Capabilities

- `keyword-catalog` staat de beheerde Python-kern toe bij het lezen van Libdoc. Projectcode en onderzochte libraries blijven buiten uitvoering.

## Impact

De [RobotCode-proef](../../../../docs/research/robotcode-compatibility.md), [importcontrole](../../../../docs/research/import-usage.md) en [Fix All](../../../../docs/research/fix-all.md) vormen de basis. De AI-proef blijft onafhankelijk. Items 8 en 11 volgen pas na deze migratie. Hun functionaliteit valt buiten deze change.

De migratie raakt de TypeScript-analyse, VS Code-adapters, Python-vergrendeling, bouwscripts, pakketcontrole en tests. De gebruikershandleiding krijgt installatie, migratie, CLI en herstel. De ontwikkelaarsroute beschrijft de procesgrens, tests en distributie. Bestaande acceptatiescenario’s voor editoracties blijven gelden.
