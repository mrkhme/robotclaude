# Externe keywords ontdekken vóór installatie

## Why

[Importreeks 5](../../../roadmap.md#importreeks-na-090) na [stap 4](../archive/2026-12-31-repair-imports-by-keyword-usage/proposal.md). Zonder geïnstalleerde library heeft de lokale omgeving vaak geen keywordinformatie. Een ontwikkelaar wil wel weten welk pakket een aanroep levert.

## What Changes

Toon offline referentietreffers met pakket, importnaam, bronversie en lokale beschikbaarheid. Begin met Browser, SeleniumLibrary en RequestsLibrary.

[RobotCode 2.9.0](../../../docs/research/robotcode-overlap.md) biedt in de editor en via optionele analyse importdiagnoses. De basis-CLI en de lintoptie zijn afzonderlijk te toetsen. Laat lokale documentatie en bestaande navigatie bij RobotCode. Onderzoek uitsluitend de ontbrekende dekking voor externe referenties.

## Capabilities

### New Capabilities
- `external-keyword-discovery` — Informatieve treffers los van importeerbare bronnen.

### Modified Capabilities


## Impact

Gedeelde zoekfunctie, catalogusweergave en gecontroleerde distributie van metadata. Documenteer het gebruikersvoorbeeld in docs/user/ en de herhaalbare controle in docs/developer/. Laat projectomgeving en dependencies intact.
