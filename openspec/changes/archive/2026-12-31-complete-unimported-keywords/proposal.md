# Proposal — Niet-geïmporteerde keywords aanvullen

[Roadmap](../../../../roadmap.md) · 05 · MVP

## Why

Tijdens typen is het zoekwerk al gedaan voordat RobotCode een onbekend keyword kan rapporteren. De keuze uit de suggestielijst moet meteen de juiste import verzorgen.

## What Changes

- Herken ondersteunde aanroepposities zonder te wachten op diagnostiek.
- Vul de bestaande suggestielijst aan met nog niet zichtbare bronnen. Behoud suggesties van RobotCode.
- Accepteer keyword en import samen of laat beide achterwege. Bewijs dit met editorproeven.
- Documenteer het aanvaarde risico dat een juist verwijderde resource nog kan worden geïmporteerd voordat de editor de bestandswijziging heeft verwerkt.

## Capabilities

### New Capabilities

- `keyword-completion`: Suggesties voor keywordcellen met expliciete bronkeuze en gekoppelde import.

### Modified Capabilities

Geen.

## Impact

Leg voor gebruikers het verschil tussen aanvullen en herstellen vast. Ontwikkelaars krijgen de verificatiematrix voor vrijgave.

Vereist 02–04. Gebruikt dezelfde kandidaten en hetzelfde importplan. Geen automatische selectie op basis van het eerste zoekresultaat of gedrag bij opslaan.

Zie [ontwerp](design.md), [scenario’s](specs/keyword-completion/spec.md) en [uitvoering](tasks.md).
