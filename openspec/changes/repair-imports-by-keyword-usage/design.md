# Resource-imports herstellen vanuit aanroepen

## Context

De huidige batchactie begint bij KeywordNotFound en veronderstelt een sluitende importketen. Bij een kapotte regel faalt juist die voorwaarde.

## Goals / Non-Goals

Verbind de foutlocatie aan de gebruikte namen. Geen spellingcorrectie, bestandsverplaatsing of wijziging van andere documenten.

## Decisions

Beoordeel een tijdelijke versie van de importgraaf met de gekozen vervanging. Tel unieke onopgeloste namen, toon regelnummers en volg publieke indirecte definities. Sorteer op dekking en daarna op pad. Vermijd automatische toewijzing op basis van de hoogste score. Laat de gebruiker bij meerdere kapotte regels de koppeling bepalen.

## Risks / Trade-offs

Verlies van variabelen of veranderde zichtbaarheid kan onopgemerkt blijven. Hercontroleer de hele combinatie inclusief bestaande aanroepen en importvolgorde. Blokkeer onzekere edits. Gebruik voor een splitsing de bestaande regel voor het eerste pad en voeg de rest erna in. Valideer versies en diagnoses opnieuw vóór één editorbewerking.
