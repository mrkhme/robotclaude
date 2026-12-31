# Betrouwbare bronkeuze in het hele project

## Context

Project._walk leest beide extensies. De editor bouwt de catalogus alleen uit .resource en hergebruikt die bij wijzigingen in .robot. Ook de padcontrole in edits.py beperkt de extensie.

## Goals / Non-Goals

Gebruik één inventaris voor alle routes. Respecteer uitsluitingen, links, geneste werkmappen en privékeywords. Geen tweede scanner.

## Decisions

Classificeer bestanden met de statische Robot-parser in resourcecontext. Alleen een extensiecheck zou suites toelaten. Laat dezelfde classificatie gelden voor imports en het volgen van afhankelijkheden. Herbereken bij bufferwijzigingen ook de rol van .robot en meet de kosten voor grote suites.

## Risks / Trade-offs

Catalog.search stopt bij een onzekere keten. Splits de beoordeling van het doel en elke kandidaat. Een onbekende bron in de zichtbaarheid van het doel blijft een blokkade waar conflicten niet uit te sluiten zijn. Geef de keten door aan het cataloguscommando.
