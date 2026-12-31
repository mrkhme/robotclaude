# 11d · Interactief diagram en Markdown-export

## Why

In een groot project wil een tester een importpad kunnen volgen en de relevante uitsnede delen in documentatie.

## What Changes

- Open een lokaal VS Code-tabblad met zoom, verschuiven, filters, in- en uitklappen, padmarkering en bronnavigatie. Exporteer de gekozen weergave als Mermaid-Markdown.
- Werk lokaal zonder modelverkeer of wijzigingen aan Robot-bronnen.

## Capabilities

### New Capabilities

- `dependency-viewer` — Interactief diagram en Markdown-export.

### Modified Capabilities

## Impact

Vereist de projectgraaf van [11a](../archive/2026-12-31-map-suite-dependencies/proposal.md), de impactanalyse van [11b](../archive/2026-12-31-trace-import-impact/proposal.md) en de markeringen van [11c](../archive/2026-12-31-highlight-unused-dependencies/proposal.md). De VSIX krijgt een [lokale diagramweergave](../../../roadmap.md#na-de-mvp) en een expliciete opslagactie. Controleer bundelgrootte en offline werking.

Vergelijk vóór uitvoering diagraminteractie en export met de [RobotCode-proef](../../../docs/research/plannen.md). Gebruik aanwezige functies via publieke interfaces of verwijs ernaar.

Beschrijf de bediening in `docs/user/dependencies.md` en de reproduceerbare proef in `docs/developer/dependencies.md`.
