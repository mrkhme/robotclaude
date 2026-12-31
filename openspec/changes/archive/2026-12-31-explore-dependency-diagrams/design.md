# Ontwerp · Suiteafhankelijkheden

## Context

11a tot en met 11c leveren de gegevens, selecties en statussen. Een statisch Mermaid-document biedt onvoldoende bediening voor grote projecten.

## Goals / Non-Goals

Gebruik dezelfde gegevens voor interactie en export. Bewaar geen projectgegevens buiten de sessie behalve op expliciet exportverzoek.

## Decisions

Gebruik een lokale VS Code-webview met een meegeleverde Mermaid-renderer. Een externe dienst vereist netwerk en zou projectgegevens ontvangen. Beperk inhoud en berichten, schakel actieve diagraminhoud uit en vertaal alleen bekende ID’s in de extensie naar actuele bronlocaties. Laat de webview uitsluitend bekende ID’s en bedieningskeuzes aan VS Code melden. Alleen de extensie communiceert met de Python-kern per vertrouwde map. Hergebruik de antwoorden van 11a–11c voor onder meer impact en bereikbaarheid. Verwerp berichten en exportverzoeken voor een vervallen revisie, ook na procesherstart.

Pas filters en ingeklapte groepen toe vóór het renderen. Deel de resulterende weergave met de export. Zoom en verschuiving veranderen alleen het kijkvenster. Laat de gebruiker een Markdown-doel kiezen en bevestig overschrijven.

## Risks / Trade-offs

Meet rendertijd en VSIX-grootte op een grote fixture. Bied bij renderproblemen de Mermaid-tekst en een uitleg. Controleer toetsenbordbediening, contrast en kwaadaardige labels ook in de export.
