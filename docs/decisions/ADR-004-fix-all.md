# ADR 004 — Eén gezamenlijk importvoorstel

Goedgekeurd op 31 december 2026.

## Vraag

Hoe kan een tester meerdere ontbrekende imports herstellen zonder tussentijdse wijzigingen of stilzwijgende bronkeuzes?

## Keuze

Bereken alle kandidaten tegen dezelfde documentversie en catalogus. Controleer de volledige afhankelijkheden van elke keuze. Een expliciet overgeslagen naam mag ook via een andere import geen nieuwe definitie krijgen. Toon bij twijfel Quick Pick. Toon voor iedere bewerking een alleen-lezen diff van twee tijdelijke documenten. Pas na hercontrole de geselecteerde regels met één editorbewerking toe.

## Alternatieven en gevolgen

Losse Quick Fixes veranderen de uitgangssituatie na elke import en vragen meerdere keren Undo. Een eigen selectietabblad biedt meer ruimte voor grote suites maar vraagt een tweede interface. De huidige selectie blijft in VS Code. De bevestigingsknoppen vereisen een zichtbare statusbalk. Bij een gewijzigde catalogus moet de gebruiker opnieuw beginnen, ook als een andere bron wijzigde.

Zie de [previewproef](../research/fix-all.md) en [bronkeuze](ADR-002-bronnen.md).

## Vervolg vanaf 0.8.0

[ADR 005](shared-core.md) legt de beoordeling van de gehele selectie en de berekening van de importregels bij de gedeelde kern. De editor beheert Quick Pick, de controle van de actuele meldingen, de diff en Undo. Herhaal de [gezamenlijke herstelproef](../developer/fix-all.md) bij wijzigingen aan deze grens.

## Padherstel vanaf 0.12.0

Gebruik de exacte ResourceNotFound-cel en tel unieke, actuele KeywordNotFound-namen. Beoordeel de importgraaf tijdelijk zonder de ontbrekende regels en valideer de gekozen bronketens samen. Gelijkende bestandsnamen bewijzen geen dekking. Ook de hoogste score legt geen toewijzing vast. De gebruiker kiest per regel en mag overslaan. De eerste resource vervangt het pad, aanvullende regels volgen er direct onder. Dit behoudt de plaats van commentaar. Weiger onzekere variabelen, cycli en botsingen. Controleer diagnoses, inhoud en bronversies na de diff opnieuw.

## Wijziging in 0.15.0

De expliciete opdracht of laatste bronselectie geeft toestemming tot toepassen. Een tweede dialoog en een aparte diff vervallen voor imports, ook bij padherstel. Controle van document, diagnoses en bronnen blijft verplicht. Voor Markdown-conversie blijft een preview nodig omdat ook de bestandsnaam verandert.

## Vier varianten vanaf 0.19.0

De [vier opdrachten](../user/configuration.md#gezamenlijk-herstel) delen één tijdelijke beoordeling van Settings. Een reeks losse editoropdrachten zou tussentijdse tekst, verouderde meldingen en meerdere Undo-stappen opleveren. De kern herberekent het voorstel na bronkeuzes. De editor verwerpt het bij gewijzigde invoer en beschermt de eigen bewerking tegen automatisch opruimen bij de eerstvolgende opslag.
