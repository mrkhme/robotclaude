# Importacties in 0.15.0

## Context

Het scenario uit de demo is reproduceerbaar door session.resource te verplaatsen naar resources/n1 en het pad in de suite ongewijzigd te laten. Een ontbrekend pad beïnvloedt alle resources. De automatische controle gebruikt daarnaast een vorige opname van het document.

## Goals / Non-Goals

Behoud de gedeelde analyse van editor, CLI en diagram. Behoud RobotCode voor zichtbare namen en echte diagnoseproblemen. Geen wijzigingen aan de projectomgeving of conversiepreview.

## Decisions

- Onderzoek directe en indirecte aanroepen vóór een onzekerheidsmelding. Houd dynamische of onvolledige ketens beschermd. Globaal alle onzekerheid negeren kan gebruikte imports verwijderen.
- Controleer de markering opnieuw op de huidige regel en test meerdere opeenvolgende bewerkingen. Baseer de uitzondering op de huidige tekst, zonder opgeslagen regelnummers.
- Laat de expliciete opdracht gelden als toestemming. Behoud selectie bij ambiguïteit en valideer vlak vóór toepassing. Houd de automatische verwijdering apart in de Undo-geschiedenis om geen eerdere invoer mee terug te draaien.
- Gebruik de gecontroleerde offline brongegevens alleen bij catalogus en completion. Valideer invoegpositie en zichtbaarheid met dezelfde kern als voor lokale bronnen. Een aparte lijst voor onbevestigde treffers voorkomt dat gezamenlijk herstel deze kiest.

## Risks / Trade-offs

Een gekozen ontbrekende library geeft een RobotCode-diagnose tot installatie. Toon daarom status en herkomst vóór acceptatie. Een onzekere keten kan opruimen blokkeren. Behoud de waarschuwing bij de oorzaak.

## Migration Plan

Laat de nieuwe demo op de ingebouwde standaardcatalogus draaien. Behoud expliciete configuratie in bestaande projecten en het aparte testprofiel van 0.14.0 als terugweg.
