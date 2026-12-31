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

Deze uitbreiding uit de [roadmap](../../../roadmap.md#na-de-mvp) bouwt voort op 11a, 11b en de importcontrole uit punt 5. Hergebruik de bevindingen uit `src/usage.ts` binnen de bestaande instelling voor importcontrole.

Beschrijf de bediening in `docs/user/dependencies.md` en de reproduceerbare proef in `docs/developer/dependencies.md`.
