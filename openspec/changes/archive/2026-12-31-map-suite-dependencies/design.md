# Ontwerp · Suiteafhankelijkheden

## Context

Na item 12 beheert `Project(root, excluded)` in `robotclaude/domain.py` de bestanden, buffers, catalogus en dekkingsfouten. De parser in `robotclaude/usage.py` kent directe imports. De gebruikscontrole behandelt diepe ketens en cycli samen en rapporteert alleen bevindingen. `Project.check()` blijft het contract voor de CLI. De lijst met bevindingen bevat onvoldoende gegevens voor een projectoverzicht.

## Goals / Non-Goals

Leg statische Settings-imports vast. Keywordaanroepen, runtimegedrag en interne Python-afhankelijkheden vallen buiten dit overzicht.

## Decisions

Voeg voor 11a een eigen aanvraag toe aan `Project.request` via het versiegebonden JSONL-protocol in `robotclaude/server.py`. Hergebruik de invoer uit `src/bridge.ts` en de verbinding via `src/process.ts` per vertrouwde map. Verwerk bufferwijzigingen en verwijderingen vóór de analyse. Geef de directe relaties en dekkingsfouten terug zonder een gebruikscontrole te starten. De editor verwerpt een antwoord bij gewijzigde revisie, annulering of procesverlies. Bouw vanuit alle gevonden bestanden, ook zonder import. Gebruik relatieve paden, bronsoort en importregel. Houd library-importnamen apart van bestanden. Toon aliassen en argumenten zonder gelijkheid van instanties te veronderstellen. Een onbekende library-installatie blijft ongeverifieerd.

Gebruik sterk samenhangende componenten om alle interne cyclische pijlen en zelflussen te markeren. Een dieptelimiet zou lange ketens ten onrechte als cyclus tonen. Sorteer stabiel en gebruik gegenereerde Mermaid-ID’s met veilig gecodeerde labels. Toon eerst een tijdelijk Mermaid-document in VS Code.

## Risks / Trade-offs

Een onleesbaar bestand, `__init__.robot` met afwijkende scope of `.robot.md` kan de dekking beperken. Vermeld de bron en beperking. Behandel suite-initialisatie afzonderlijk van testsuites.
