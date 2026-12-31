# Ontwerp · Suiteafhankelijkheden

## Context

11a levert directe relaties met herkomst. Uit de lijst met meldingen uit punt 5 zijn die paden niet te reconstrueren.

## Goals / Non-Goals

Onderzoek potentiële impact binnen één workspacefolder. Een selectie beperkt de startpunten. Een daadwerkelijke testuitkomst valt buiten scope.

## Decisions

Maak in Python een omgekeerde index op de volledige graaf van 11a. Laat VS Code uitsluitend start-ID’s, richting, map en revisie doorgeven via de bestaande procesverbinding. Controleer in de kern dat ieder startpunt bij de actuele graaf hoort en verwerp een selectie over verschillende mappen. Loop voor impact naar importeurs en voor afhankelijkheden naar doelen. Bewaar de oorspronkelijke pijlrichting in beide weergaven. Laat de gebruiker een library kiezen uit de gevonden importnamen.

Gebruik één verzameling bezochte knopen per richting voor alle startpunten en verzamel alle betrokken pijlen. Zo blijven parallelle routes zichtbaar zonder ieder mogelijk pad uit te schrijven. Tel unieke suitepaden.

## Risks / Trade-offs

Een scan van alleen de geselecteerde map mist gebruikers. Scan de volledige workspacefolder en meld ontbrekende dekking. Vraag bij meerdere workspacefolders om één projectkeuze.
