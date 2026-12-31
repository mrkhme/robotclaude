# Resource-imports herstellen vanuit aanroepen

## Why

[Importreeks 4](../../../roadmap.md#importreeks-na-090) na [stap 3](../archive/2026-12-31-manage-keyword-catalog-automatically/proposal.md). Een verdwenen bron kan hernoemd of opgesplitst zijn. De huidige batchactie voegt regels toe en kan een kapotte regel laten staan.

## What Changes

Bied op de foutieve Resource-regel een keuze met verklaarde aanroepen. Laat Fix All vervangingen en toevoegingen gezamenlijk beoordelen in suites en resources.

[RobotCode 2.9.0](../../../docs/research/robotcode-overlap.md) biedt in de editor en via optionele analyse importdiagnoses. De basis-CLI en de lintoptie zijn afzonderlijk te toetsen. Gebruik ResourceNotFound en actuele KeywordNotFound-meldingen van RobotCode. Controleer de ontbrekende herstelkeuze opnieuw.

## Capabilities

### New Capabilities


### Modified Capabilities
- `keyword-imports` — Gerichte vervanging en gecombineerd herstel.
- `robotcode-compatibility` — Diagnose koppelen aan een importregel of aanroep.

## Impact

actions.py, edits.py, src/fixes.ts en src/fixAll.ts. Documenteer het gebruikersvoorbeeld in docs/user/ en de herhaalbare controle in docs/developer/. Laat projectomgeving en dependencies intact.
