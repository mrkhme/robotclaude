## Why

De melding in VS Code zet bronpaden, uitsluitingen en pakketgegevens op één regel. In de demo van 0.19.1 levert `robotclaude catalog tests/demo.robot` 202 kandidaten als JSON. Een gebruiker wil zien welke bron een keyword levert en waarom een importvoorstel ontbreekt.

## What Changes

- Bied eerst leesbare uitvoer met `robotclaude keywords tests/demo.robot`, zoeken met `--search` en optioneel `--json`. Behoud het JSON-contract van `catalog`.
- Open met **RobotClaude: Keyword Explorer** een doorzoekbare zijbalk voor het actieve bestand. Toon bronnen, lokale beschikbaarheid, problemen en toepasselijke acties. Hernoem verversen naar **RobotClaude: Keywordbronnen vernieuwen**.

## Capabilities

### New Capabilities

- `keyword-explorer` toont de importmogelijkheden en uitsluitingen van RobotClaude per bestand.

### Modified Capabilities

Geen wijzigingen aan de importregels.

## Impact

[Stap 16](../../../roadmap.md#vervolg-na-0140) bouwt op de [gedeelde kern](../../../docs/research/shared-core.md) en stap 12a. [RobotCode 2.9.0](../../../docs/research/keyword-discovery.md) verzorgt de keywordboom, navigatie en documentatie. De [CLI inclusief analyze en lint](../../../docs/research/robotcode-interfaces.md) rapporteert diagnoses. RobotClaude verklaart alleen zijn eigen importkeuzes. Werk CLI-hulp, gebruikershandleiding, FAQ en ontwikkelaarsdocumentatie over het protocol bij.
