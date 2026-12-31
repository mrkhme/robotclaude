# 11a · Mermaid-projectoverzicht

## Why

Bij een wijziging aan een gedeelde resource is uit één suite lastig af te leiden welke andere suites dezelfde bron importeren.

## What Changes

- Toon standaard alle suites en resources van één workspacefolder met hun directe imports. Maak indirecte paden, gedeelde bronnen, cycli en onopgeloste imports herkenbaar.
- Werk lokaal zonder modelverkeer of wijzigingen aan Robot-bronnen.

## Capabilities

### New Capabilities

- `suite-dependencies` — Mermaid-projectoverzicht.

### Modified Capabilities

## Impact

Vereist [item 12](../../../../roadmap.md#gedeelde-kern-en-testomgeving), de lokale catalogus en de importcontrole. Gebruik de gedeelde projectinventaris en importregels in Python voor het [projectoverzicht](../../../../roadmap.md#na-de-mvp).

Vergelijk vóór uitvoering projectoverzicht en cycli met de [RobotCode-proef](../../../../docs/research/plannen.md). Gebruik aanwezige functies via publieke interfaces of verwijs ernaar.

Beschrijf de bediening in `docs/user/dependencies.md` en de reproduceerbare proef in `docs/developer/dependencies.md`.
