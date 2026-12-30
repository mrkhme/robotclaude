# Proposal — Ontbrekende import herstellen via Ctrl+.

[Roadmap](../../../../roadmap.md) · 04 · MVP

## Why

Na het typen of plakken van een aanroep kost het zoeken en overnemen van het juiste importpad tijd. De gebruiker wil een bestaande definitie kunnen kiezen naast de acties van RobotCode.

## What Changes

- Bied een Quick Fix per geschikte bron met zichtbaar type en pad of librarynaam.
- Maak of verrijk de Settings-sectie met behoud van bestaande tekst en opmaak.
- Deel de bewerkingslogica met 05. Controleer vlak voor toepassen opnieuw en laat twijfelgevallen ongemoeid.

## Capabilities

### New Capabilities

- `keyword-imports`: Veilige importplanning en toepassing van een gekozen bron bij een concrete foutmelding.

### Modified Capabilities

Geen.

## Impact

De gids voor geplakte aanroepen en de technische uitleg over veilige Settings-bewerkingen worden samen bijgewerkt.

Vereist 02 en 03. Wijzigt uitsluitend de actieve editorbuffer na keuze. Geen Fix All, opslaan, sorteren of corrigeren van de keywordnaam.

Zie [ontwerp](design.md), [scenario’s](specs/keyword-imports/spec.md) en [uitvoering](tasks.md).
