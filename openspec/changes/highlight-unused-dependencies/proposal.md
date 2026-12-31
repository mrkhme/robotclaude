# 11c · Mogelijk ongebruikte imports en resources

## Why

Een resource kan alleen door andere onbereikbare resources worden geïmporteerd. Een telling van inkomende pijlen mist dat probleem.

## What Changes

- Markeer imports zonder gevonden gebruik en resources zonder bekend pad vanaf een suite afzonderlijk. Maak onzekerheid zichtbaar.
- Werk lokaal zonder modelverkeer of wijzigingen aan Robot-bronnen.

## Capabilities

### New Capabilities

- `dependency-indicators` — Mogelijk ongebruikte imports en resources.

### Modified Capabilities

## Impact

Vereist [11a](../archive/2026-12-31-map-suite-dependencies/proposal.md), [11b](../archive/2026-12-31-trace-import-impact/proposal.md) en de gedeelde importcontrole van item 12. Koppel de [markeringen](../../../roadmap.md#na-de-mvp) aan bestaande bevindingen van `robotclaude/usage.py` binnen de instelling voor importcontrole.

Vergelijk vóór uitvoering gebruik per import en bereikbaarheid met de [RobotCode-proef](../../../docs/research/plannen.md). Gebruik aanwezige functies via publieke interfaces of verwijs ernaar.

Beschrijf de bediening in `docs/user/dependencies.md` en de reproduceerbare proef in `docs/developer/dependencies.md`.
