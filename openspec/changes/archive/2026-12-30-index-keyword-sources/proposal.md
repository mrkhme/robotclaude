# Proposal — Gedeelde catalogus voor resources en libraries

[Roadmap](../../../../roadmap.md) · 03 · MVP

## Why

Een onbekend keyword kan een typefout, ontbrekende import of naamconflict zijn. Beide editorroutes moeten dezelfde bronnen vinden en kunnen uitleggen waarom een bron geschikt is.

## What Changes

- Ontdek statische resourcekeywords en lees expliciet gekoppelde Libdoc-JSON per workspacefolder.
- Bied exacte en prefixzoekopdrachten met bronidentiteit, importstatus en reden voor uitsluiting.
- Werk de catalogus incrementeel bij en voorkom dubbele, indirecte en cyclische imports.

## Capabilities

### New Capabilities

- `keyword-catalog`: Lokale vindbaarheid, actualiteit, zichtbaarheid en herkomst van importeerbare keywords.

### Modified Capabilities

Geen.

## Impact

Gebruikers krijgen een catalogusvoorbeeld en ontwikkelaars de regels voor bereikbaarheid en actualiteit.

Vereist 02. Voegt lokale configuratie en bestandswaarnemers toe. Geen eigen language server, automatische package-installaties, modelaanroepen of documentbewerkingen.

Zie [ontwerp](design.md), [scenario’s](specs/keyword-catalog/spec.md) en [uitvoering](tasks.md).
