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

Het [stopbesluit](../../../docs/research/ai-evaluation.md) blijft gelden na [item 12](../../../roadmap.md#gedeelde-kern-en-testomgeving). Gebruik bij een vervolg de lokale catalogus en importplannen van de gedeelde kern. De CLI voor importcontrole en de beheerde runtime krijgen geen modelkoppeling. Vergelijk vooraf de [zoekfuncties van RobotCode](../../../docs/research/plannen.md) en laat bestaande navigatie en suggesties aan RobotCode.

Zie [ontwerp](design.md), [scenario’s](specs/assisted-keyword-search/spec.md) en [uitvoering](tasks.md).
