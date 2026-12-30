# Proposal — RobotCode betrouwbaar herkennen en testen

[Roadmap](../../../../roadmap.md) · 02 · Voorwaarde voor MVP

## Why

De lokale code van RobotCode 2.9.0 noemt KeywordNotFound. We moeten vaststellen wat in de editor aankomt voordat importacties op deze melding mogen vertrouwen.

## What Changes

- Voeg een kleine adapter en een herhaalbare integratieproef toe. Leg waarnemingen en de geteste versies vast.
- Vergelijk publieke symbolen met de bekende inhoud van ongeïmporteerde bestanden en controleer completion naast RobotCode.
- Bewijs dat een import de bedoelde diagnose oplost. Geef bij ontbrekende integratie bruikbare uitleg zonder zelf bestanden te wijzigen.

## Capabilities

### New Capabilities

- `robotcode-compatibility`: RobotClaude rapporteert de beschikbaarheid van de integratie en herkent alleen bruikbare RobotCode-diagnoses.

### Modified Capabilities

Geen.

## Impact

Gebruikers krijgen hulp bij een ontbrekende integratie. Ontwikkelaars krijgen een reproduceerbare versie- en diagnoseproef.

Vereist 01. Gebruikt publieke VS Code-interfaces en geïsoleerde fixtures. Het resultaat bepaalt de indexstrategie voor 03 en de compatibiliteitsgrens voor 04–05.

Zie [ontwerp](design.md), [scenario’s](specs/robotcode-compatibility/spec.md) en [uitvoering](tasks.md).
