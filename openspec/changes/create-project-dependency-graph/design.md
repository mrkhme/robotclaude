# Projectgraaf als document

## Context

De gedeelde kern levert de volledige graaf al. De editor kiest nu een deelgraaf en bouwt een webview met een eigen Mermaid-runtime.

## Goals / Non-Goals

Eén opdracht voor één volledig lokaal project. Geen selectie, dialoog voor losse export, netwerk of ingebouwde diagramviewer.

## Decisions

- Gebruik de bestaande volledige graph-aanvraag met actuele buffers. Neem uit de aanroep alleen de projectroot over. Vraag bij meerdere projecten zonder context welke root bedoeld is.
- Hergebruik de veilige labels en de generatie van Markdown. Laat VS Code de tekst openen zodat gebruikers de eigen Markdown-voorbeeldweergave kunnen kiezen. Laat de JavaScript-renderer weg uit de VSIX.
- Kies standaard dependency-graph.md in de root. Beperk de uitvoermap tot relatieve submappen in hetzelfde project en weiger verbindingen naar andere mappen. Markeer de uitvoer met een inhoudscontrole zodat herhalen geen handmatige wijzigingen wist. Hercontroleer de analyse vlak voor schrijven.

## Risks / Trade-offs

Een Markdown-viewer kan weergavelimieten hebben. De Mermaid-tekst blijft volledig beschikbaar. Een handmatig gewijzigd diagram vraagt een andere uitvoermap of verplaatsing van het bestaande bestand. Behoud de vorige testomgeving als terugweg.
