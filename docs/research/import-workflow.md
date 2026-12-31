# Importherstel in 0.17.0

De [vergelijking met RobotCode 2.9.0](import-actions.md) en [proef met de optionele CLI](project-graph.md) blijven van toepassing. De code actions van RobotCode bieden geen opruimactie voor ongebruikte imports. RobotCode verzorgt zichtbare keywords en diagnoses. RobotClaude gebruikt zijn eigen statische index voor ontbrekende bronnen en de [offline referenties](external-keywords.md).

De oude demo met Collections.json en het zoekcommando dateert van vóór de huidige pakketproef. De oorspronkelijke suite gebruikt Check Connection via session.resource. Een verwijdering van die indirecte import zou de suite breken. De regressieproef vergelijkt beide situaties. Bij twijfel blijft automatisch verwijderen uit. Het overzicht en een handmatige actie op enkelregelige imports blijven beschikbaar.

Bij een uniek verplaatst bestand controleert de kern bestandsnaam, definitie en importconflicten. De editor controleert het actuele plan opnieuw voor het vervangen van de padcel. Andere ontbrekende imports kunnen een tweede opdracht vereisen.

Een eerste hostproef accepteerde een voorstel terwijl tijdens de selectie een bestand verdween. De proef wacht nu aantoonbaar op de extra bron. Na een bronkeuze leest de kern de schijf opnieuw, ook als de editor nog geen bestandsevent doorgaf. Een kerntest verwijdert één van twee bronnen zonder bestandsevent en controleert dat de stempel verandert.

In de uitgebreide demo gebruikt orders.robot zowel Place Order uit orders.resource als Check Order Number uit de onderliggende checks.resource. Bij de eerste proef blokkeerde de tweede naam de padwijziging. De controle neemt nu ook de onderliggende bronnen van het verplaatste bestand mee. De conflicttest met een overschreven Log blijft gelden.

Bij één herhaling verscheen geen import na het accepteren van de volledig uitgeschreven naam Deep Login. De provider had die naam wel gemeld. Het is onbekend of het suggestievenster de keuze verwerkte. De host controleert de provider bij de volledige naam en accepteert daarna vanuit de prefix Deep Log zodra die suggestie daadwerkelijk beschikbaar is. Undo moet de prefix en de oorspronkelijke Settings samen herstellen.
