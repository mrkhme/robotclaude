# RobotClaude als zelfstandig Python-product

## Why

De [refactor uit 0.8.0](../2026-12-31-share-python-core/proposal.md) deelde analyse, maar beperkte de CLI tot controle. Gebruikers hebben nog VS Code nodig om onder meer importvoorstellen toe te passen en een projectdiagram te maken.

## What Changes

- Scheid het zelfstandig installeerbare Python-pakket en de VS Code-client binnen dezelfde repository. Houd de bestaande bouwcommando’s vanuit de hoofdmap bruikbaar.
- Lever elke zelfstandige functie eerst via Python en de CLI. Ontsluit bestaande importacties, catalogus, status en diagrammen. Behoud importcontrole en conversie.
- Laat VS Code dezelfde functies via het blijvende Python-proces gebruiken. Verplaats beslisregels en het genereren van deelbare uitvoer naar Python.
- Laat `robotclaude` zonder argumenten dezelfde hulp tonen als `--help`. Maak de CLI direct bereikbaar in de geïntegreerde terminal van elke nieuwe testomgeving.
- Beperk deze migratie tot bestaande functies. De [volgende change](../2027-01-01-unify-import-fixes/proposal.md) voegt de vier gecombineerde importopdrachten toe.

## Capabilities

### New Capabilities

Geen.

### Modified Capabilities

- `shared-analysis` vereist zelfstandige CLI-toegang, één functionele implementatie en aantoonbaar gelijke resultaten via beide interfaces.

## Impact

[ADR 007](../../../../docs/decisions/ADR-007-python-product.md) bouwt voort op de [gedeelde kern](../../../../docs/research/shared-core.md) en de [pakketproef 0.17.1](../../../../docs/research/auto-remove.md#pakketproef-0171). De [RobotCode-proef](../../../../docs/research/robotcode-overlap.md) onderscheidt de editorproviders en optionele analyse en lint van RobotCode 2.9.0 van RobotClaude-bronkeuze en herstel. Gebruik publieke diagnoses waar ondersteund. Kopieer geen RobotCode-analyse om de CLI te vullen.

Herzie pakketpaden, tests, scripts, gebruikershulp en ontwikkelhandleidingen. Behoud pakketnamen, versieafspraken, isolatie en het bestaande CI-contract. Publicatie volgt afzonderlijk.
