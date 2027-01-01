## Context

De editor voegt in `vscode/src/extension.ts` paden, redenen en opmerkingen samen. De CLI levert in `python/src/robotclaude/source_cli.py` een machineleesbaar antwoord dat bestaande scripts gebruiken.

## Goals / Non-Goals

Maak importkeuzes vindbaar en verklaarbaar. Laat zichtbare keywords en documentatie bij RobotCode. Installeer geen pakketten en laad geen projectcode.

## Decisions

- Voeg een afzonderlijke opdracht `keywords BESTAND [--search TEKST] [--json]` toe om bestaande scripts te beschermen. Hergebruik de Python-bronselectie en offline referenties. Lever gestructureerde statussen zodat de editor geen meldingstekst hoeft te ontleden.
- Groepeer resources, standaardlibraries en externe libraries. Toon installatie en importeerbaarheid afzonderlijk. Een referentieversie bewijst geen installatie.
- Gebruik een native VS Code-boom met zoeken en filters. Behoud de bestaande opdracht-ID's. Verwijs voor documentatie naar RobotCode. Hergebruik de bestaande importactie waar die geldig is.

## Risks / Trade-offs

Onopgeslagen buffers kunnen afwijken van de CLI. Toon het doelbestand en verwerp verouderde antwoorden. Voorkom overlap door de weergave te beperken tot RobotClaude-voorstellen en verklaringen.
