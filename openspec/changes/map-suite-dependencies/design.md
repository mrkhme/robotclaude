# Ontwerp · Suiteafhankelijkheden

## Context

De werkruimtescan in `src/review.ts` leest gewijzigde buffers en meldt ontbrekende dekking. `src/usage.ts` geeft bevindingen terug en behandelt diepe ketens en cycli samen.

## Goals / Non-Goals

Leg statische Settings-imports vast. Keywordaanroepen, runtimegedrag en interne Python-afhankelijkheden vallen buiten dit overzicht.

## Decisions

Scheid op verzoek het verzamelen van bestanden en importregels van de gebruikscontrole. Bouw vanuit alle gevonden bestanden, ook zonder import. Gebruik relatieve paden, bronsoort en importregel. Houd library-importnamen apart van bestanden. Toon aliassen en argumenten zonder gelijkheid van instanties te veronderstellen. Een onbekende library-installatie blijft ongeverifieerd.

Gebruik sterk samenhangende componenten om alle interne cyclische pijlen en zelflussen te markeren. Een dieptelimiet zou lange ketens ten onrechte als cyclus tonen. Sorteer stabiel en gebruik gegenereerde Mermaid-ID’s met veilig gecodeerde labels. Toon eerst een tijdelijk Mermaid-document in VS Code.

## Risks / Trade-offs

Een onleesbaar bestand, `__init__.robot` met afwijkende scope of `.robot.md` kan de dekking beperken. Vermeld de bron en beperking. Behandel suite-initialisatie afzonderlijk van testsuites.
