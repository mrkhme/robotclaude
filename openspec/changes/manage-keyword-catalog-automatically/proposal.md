# Automatische catalogus buiten het project

## Why

[Importreeks 3](../../../roadmap.md#importreeks-na-090) na [stap 2](../archive/2026-12-31-investigate-robotcode-keyword-discovery/proposal.md). De demo koppelt Collections aan een Libdoc-bestand. Gebruikers moeten nu zelf metadata aanleveren, zelfs voor standaardlibraries.

## What Changes

Herken de publieke standaardkeywords en veilig beschikbare gegevens van geïnstalleerde libraries. Vernieuw automatisch en op verzoek. Laat expliciete configuratie werken.

[RobotCode 2.9.0](../../../docs/research/robotcode-overlap.md) biedt in de editor en via optionele analyse importdiagnoses. De basis-CLI en de lintoptie zijn afzonderlijk te toetsen. Gebruik de uitkomsten van stap 2. Laat zichtbare keywords en BuiltIn-aanvulling bij RobotCode.

## Capabilities

### New Capabilities


### Modified Capabilities
- `keyword-catalog` — Automatische bronnen, voorrang, opslag en verversing.

## Impact

sources.py, Project._config, CLI, editorstatus en pakketopbouw. Documenteer het gebruikersvoorbeeld in docs/user/ en de herhaalbare controle in docs/developer/. Laat projectomgeving en dependencies intact.
