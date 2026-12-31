# Eén afhankelijkheidsdiagram voor het hele project

## Why

De gebruiker wil vanuit elke context alle projectrelaties in een deelbaar bestand zien. De oude ingangen filteren op suite, map, library of richting en vereisen een afzonderlijke export.

## What Changes

- **BREAKING** Vervang alle diagramacties door Create dependency graph, ook in Explorer en de editor.
- Schrijf dependency-graph.md met Mermaid in de hoofdmap of een ingestelde projectmap en open het in VS Code.
- Behoud de volledige analyse, beperkingen en veilige labels. De interactieve webview vervalt.

## Capabilities

### New Capabilities

### Modified Capabilities

- `suite-dependencies` voor het volledige project via één ingang.
- `import-impact` voor alle verbindingen ongeacht de selectie.
- `dependency-viewer` voor het bewaren en openen van Markdown.

## Impact

Na [11a–d](../../../../docs/research/dependencies.md) en de verbeterde importcontrole. RobotCode 2.9.0 biedt documentinformatie, navigatie en diagnoses. Ook in de optionele analyzer en Robocop ontbreekt een projectbrede Markdown-export. Hergebruik de bestaande graaf. Werk pakketcontrole, instellingen, ontwikkelaarsdocumentatie en demo bij.
