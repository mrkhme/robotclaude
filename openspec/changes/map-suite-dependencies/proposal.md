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

Deze uitbreiding uit de [roadmap](../../../roadmap.md#na-de-mvp) bouwt voort op 03 en de importcontrole uit punt 5. De scan uit `src/review.ts` en importgegevens uit `src/usage.ts` vormen de basis voor een lokale Mermaid-weergave.

Beschrijf de bediening in `docs/user/dependencies.md` en de reproduceerbare proef in `docs/developer/dependencies.md`.
