# Betrouwbare bronkeuze in het hele project

## Why

[Importreeks 1](../../../../roadmap.md#importreeks-na-090) na de gedeelde kern en afhankelijkheidsgraaf van 0.9.0. De kern doorloopt submappen al. In een geheugenproef werkte resource/n1/s1/login.resource vanuit beide bestandstypen. Een oud pad of een onbekende library blokkeerde de zoekactie. De precieze editoroorzaak is nog open.

## What Changes

Vind ook geldige resources met extensie .robot. Leg per kandidaat uit waarom een bron ontbreekt of afvalt. Houd veilige keuzes beschikbaar in Quick Fix, aanvullen en Fix All.

[RobotCode 2.9.0](../../../../docs/research/robotcode-overlap.md) biedt in de editor en via optionele analyse importdiagnoses. De basis-CLI en de lintoptie zijn afzonderlijk te toetsen. Workspace Symbols miste gesloten bronnen. Behoud RobotCode voor zichtbare namen en diagnoses.

## Capabilities

### New Capabilities


### Modified Capabilities
- `keyword-catalog` — Projectbereik, bronvalidatie en gerichte uitsluiting.

## Impact

domain.py, catalog.py, edits.py en de bufferverwerking in src/bridge.ts. Documenteer het gebruikersvoorbeeld in docs/user/ en de herhaalbare controle in docs/developer/. Laat projectomgeving en dependencies intact.
