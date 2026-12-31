# Bewijs voor keywordgegevens uit RobotCode

## Why

[Importreeks 2](../../../roadmap.md#importreeks-na-090) na [stap 1](../archive/2026-12-31-improve-project-wide-import-discovery/proposal.md). Een interne aanroep voor librarydocumentatie kan Python laden. De aanwezigheid van een methode zegt weinig over ondersteund gebruik vanuit een andere extensie.

## What Changes

Lever een reproduceerbare compatibiliteitsmatrix met een besluit per gegevensbron voor stap 3. Een onderbouwde afwijzing van een route is ook een geldig proefresultaat.

[RobotCode 2.9.0](../../../docs/research/robotcode-overlap.md) biedt in de editor en via optionele analyse importdiagnoses. De basis-CLI en de lintoptie zijn afzonderlijk te toetsen. Vergelijk documentkeywords, imports en librarydocumentatie met de keywordboom, completion en analyse.

## Capabilities

### New Capabilities


### Modified Capabilities
- `robotcode-compatibility` — Toetsbare voorwaarden voor het hergebruik van keywordgegevens.

## Impact

Geïsoleerde proeven en documentatie. Geen productwijziging, runtimekoppeling of pakketrelease. Documenteer het gebruikersvoorbeeld in docs/user/ en de herhaalbare controle in docs/developer/. Laat projectomgeving en dependencies intact.
