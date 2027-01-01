# Afhankelijkheden per map, bestand en keyword

## Why

Een klik op één suite levert nu de hele projectgraaf op. Een tester wil bij een grote webwinkel alleen de afhankelijkheden van Checkout volgen en op de pijlen zien welke keywords de suite gebruikt. Voor een architectuuroverzicht volstaan mappen.

De [gedeelde kern](../../../../docs/research/shared-core.md), [projectgraaf](../../../../docs/research/project-graph.md) en [Python-distributie](../../../../docs/research/python-product.md) zijn getest. De projectproef met RobotCode 2.9.0 vond navigatie, keywordboom en documentatie in de editor en diagnoserapporten via de optionele analyzer en Robocop. Geen daarvan leverde de gevraagde deelbare Mermaid-graaf. Laat navigatie en diagnoses bij RobotCode en controleer de overlap opnieuw vóór uitvoering.

## What Changes

- Kies Folders, Files of Keywords en volg imports vanaf een project, map of bestand tot de gekozen diepte. Bied dezelfde analyse eerst in de CLI aan.
- Groepeer bestanden per map en tel statische keywordaanroepen per verbinding.
- **BREAKING** Verwijder de omgekeerde zoekrichting, inclusief `--impact`. De voorwaartse selectie blijft.
- **BREAKING** De editor gebruikt de aangeklikte scope en schrijft standaard onder `.graphs` met scope, niveau en diepte in de naam. Behoud bestaande bestanden. Ondersteun MD en MMD.

## Capabilities

### New Capabilities

Geen.

### Modified Capabilities

- `suite-dependencies` bepaalt selectie, diepte, presentatie en tellingen.
- `import-impact` verliest de verplichting om buiten iedere selectie het hele project te tonen.
- `dependency-viewer` regelt bediening en veilige uitvoer.
- `shared-analysis` legt de publieke CLI en gelijkheid met de editor vast.

## Impact

Pas Python-analyse, export, protocol, VS Code-menu’s en instellingen aan. Werk CLI-hulp, gebruikersgids, ontwikkelaarsproeven en migratienotities bij. [Roadmap](../../../../roadmap.md) 23–26 blijven apart. HTML, de call graph, algemene herindeling van instellingen en bestanden zoals SQL-scripts vallen buiten deze change.
