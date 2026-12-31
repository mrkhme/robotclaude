# 11b · Impactanalyse

## Why

Een ontwikkelaar wil vóór een wijziging weten welke suites en tussenliggende resources geraakt kunnen worden.

## What Changes

- Volg imports in beide richtingen vanuit het actieve bestand, een selectie, een map met submappen of een library. Tel iedere betrokken suite één keer.
- Werk lokaal zonder modelverkeer of wijzigingen aan Robot-bronnen.

## Capabilities

### New Capabilities

- `import-impact` — Impactanalyse.

### Modified Capabilities

## Impact

Vereist [11a](../archive/2026-12-31-map-suite-dependencies/proposal.md) op de gedeelde kern. De editor en Explorer geven startpunten door. De kern berekent de [impact](../../../roadmap.md#na-de-mvp) over dezelfde volledige projectgraaf.

Vergelijk vóór uitvoering impact in beide richtingen met de [RobotCode-proef](../../../docs/research/plannen.md). Gebruik aanwezige functies via publieke interfaces of verwijs ernaar.

Beschrijf de bediening in `docs/user/dependencies.md` en de reproduceerbare proef in `docs/developer/dependencies.md`.
