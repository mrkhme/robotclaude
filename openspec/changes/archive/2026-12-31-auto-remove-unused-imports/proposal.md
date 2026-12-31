# Ongebruikte imports automatisch verwijderen

[Roadmap · 5a](../../../../roadmap.md#uitzonderingen-en-verwijderen-bij-importcontrole)

## Why

Na het verwijderen van de laatste aanroep blijft de import staan. Wie vaak tests herschrijft wil die regels automatisch opruimen en tegelijk imports voor bijvoorbeeld initialisatie bewust behouden.

## What Changes

- Kies per werkmap tussen uit, direct na het laatste gebruik, bij automatisch opslaan of bij handmatig opslaan. De bestaande importcontrole blijft de hoofdschakelaar.
- Verwijder alleen actuele, aantoonbaar beoordeelde Resource- en Library-regels zonder gevonden gebruik, samen zonder dialoog en herstelbaar met Undo. Behoud indirect en onzeker gebruik.
- Onderdruk met `# robotclaude.unusedImports.autoRemove: off` de bevinding en verwijdering voor precies de regel eronder. De import blijft meetellen voor andere afhankelijkheden.

## Capabilities

### New Capabilities

Geen.

### Modified Capabilities

- `import-usage-review` krijgt een automatische route naast de handmatige preview en een uitzondering per regel.
- `import-check-cli` respecteert dezelfde uitzondering bij de alleen-lezen controle van opgeslagen tekst.
- `dependency-indicators` behoudt de pijl zonder waarschuwing voor de uitgezonderde import.

## Impact

Bouw voort op [importcontrole](../../../../docs/research/import-usage.md), [gedeelde kern](../../../../docs/research/shared-core.md) en [diagrammen](../../../../docs/research/dependencies.md). De [proef met RobotCode 2.9.0](../../../../docs/research/robotcode-overlap.md) vond in de editor en optionele analyse meldingen op definities. Ook de optionele lintproef gaf geen melding op de ongebruikte imports in idle.robot. Toets de opslaacties afzonderlijk vóór implementatie.

Wijzig de analyse in het wheel, instellingen en gebeurtenissen in VS Code. Beschrijf uitzonderingen, risico’s en herstel in de gebruikershandleiding en de controles in de ontwikkelaarshandleiding. Geen verwijdering van bestanden, projectbrede schrijfactie of wijziging van RobotCode-diagnoses.
