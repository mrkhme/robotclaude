# Proposal — Fix All Missing Imports

[Roadmap](../../../../roadmap.md#na-de-mvp) · Uitbreiding 1 na de MVP

## Why

Na het plakken van een suite moet een tester nu per ontbrekende bron een Quick Fix kiezen. Eén gezamenlijk voorstel maakt zichtbaar welke imports meerdere aanroepen oplossen en waar de tester een bron moet kiezen.

## What Changes

- Start **Fix All Missing Imports** via Ctrl+. bij een ontbrekend keyword, het opdrachtenpalet of het submenu RobotClaude in de editor. Neem ook de bestaande opdracht **Imports controleren** op in dat submenu.
- Beoordeel het hele actieve bestand. Combineer lokale resources en geconfigureerde libraries zonder dubbele of overbodige indirecte imports.
- Ga bij een volledig eenduidig resultaat direct naar de diff. Gebruik anders Quick Pick voor selectie, bronconflicten en een overzicht van onopgeloste namen met regelnummers.
- Laat de gebruiker de volledige diff bevestigen. Pas het voorstel in één herstelbare bewerking toe. Laat onbekende aanroepen staan.

## Capabilities

### New Capabilities

Geen.

### Modified Capabilities

- `keyword-imports` krijgt een aparte opdracht voor gezamenlijk herstel. De bestaande Quick Fix blijft één import per keuze toevoegen.

## Impact

Voortbouwend op 02–05 en de [geteste MVP](../../../../docs/research/mvp-0.5.1.md) gebruiken we de RobotCode-diagnoses, catalogus en importplanner. De [importcontrole](../../../../docs/research/import-usage.md) deelt alleen het menu. De providerproef van 06 is onafhankelijk.

Betrokken zijn het extensiemanifest, de editorintegratie, de lokale analyse en de unit- en hosttests. Voeg een gebruikersvoorbeeld toe in `docs/user/auto-import.md` en een reproduceerbare proef in `docs/developer/fix-all.md`. Het uitgebreide selectietabblad volgt eventueel in een eigen change.

Zie [ontwerp](design.md), [scenario’s](specs/keyword-imports/spec.md) en [taken](tasks.md).
