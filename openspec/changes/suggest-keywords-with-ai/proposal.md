# Proposal — Optioneel zoeken met AI na de MVP

[Roadmap](../../../roadmap.md) · 06 · Na MVP, optioneel

## Why

Een ontwikkelaar weet soms wel wat een keyword moet doen maar kent de naam niet. We willen meten of een model hierbij meer bestaande kandidaten vindt dan lokale tekstmatching.

## What Changes

- Vergelijk eerst met lokale zoekresultaten. Maak modelgebruik optioneel en per verzoek inzichtelijk.
- Beperk antwoorden tot bekende kandidaat-ID’s. Toon bron en voorgestelde wijziging ter bevestiging.
- Behoud de lokale werking bij afwijzing, vertraging, ongeldige uitvoer of ontbreken van een provider.

## Capabilities

### New Capabilities

- `assisted-keyword-search`: Expliciet gestarte, begrensde rangschikking van bestaande keywords met lokale controle.

### Modified Capabilities

Geen.

## Impact

De onderzoeksuitkomst blijft vindbaar. Bij vrijgave krijgen gebruikers gegevensbeleid en ontwikkelaars het geteste providercontract.

Na 05, apart vrij te geven. De MVP krijgt geen modelafhankelijkheid. Provider, kosten, beschikbaarheid en gegevensverwerking zijn nog te besluiten. Geen chatagent, eigen codegeneratie of automatische verzending.

Zie [ontwerp](design.md), [scenario’s](specs/assisted-keyword-search/spec.md) en [uitvoering](tasks.md).
