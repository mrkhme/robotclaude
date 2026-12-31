# ADR 004 — Eén gezamenlijk importvoorstel

Goedgekeurd op 31 december 2026.

## Vraag

Hoe kan een tester meerdere ontbrekende imports herstellen zonder tussentijdse wijzigingen of stilzwijgende bronkeuzes?

## Keuze

Bereken alle kandidaten tegen dezelfde documentversie en catalogus. Controleer de volledige afhankelijkheden van elke keuze. Een expliciet overgeslagen naam mag ook via een andere import geen nieuwe definitie krijgen. Toon bij twijfel Quick Pick. Toon voor iedere bewerking een alleen-lezen diff van twee tijdelijke documenten. Pas na hercontrole de geselecteerde regels met één editorbewerking toe.

## Alternatieven en gevolgen

Losse Quick Fixes veranderen de uitgangssituatie na elke import en vragen meerdere keren Undo. Een eigen selectietabblad biedt meer ruimte voor grote suites maar vraagt een tweede interface. De huidige selectie blijft in VS Code. De bevestigingsknoppen vereisen een zichtbare statusbalk. Bij een gewijzigde catalogus moet de gebruiker opnieuw beginnen, ook als een andere bron wijzigde.

Zie de [previewproef](../research/fix-all.md) en [bronkeuze](ADR-002-bronnen.md).
