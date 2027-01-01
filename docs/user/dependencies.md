# Alle importpaden van een project

Open de vertrouwde demo met [Start.cmd](getting-started.md). Druk Ctrl+Shift+P en kies **Create dependency graph**. De opdracht staat ook in het menu **RobotClaude** van de Robot-editor en in het contextmenu van de VS Code-verkenner. De selectie bepaalt alleen de projectmap. Zijn er meerdere projectmappen zonder actieve bron, kies dan één map.

VS Code opent `dependency-graph.md` in de hoofdmap of de [ingestelde submap](configuration.md#projectdiagram). Gebruik Ctrl+Shift+V voor een Markdown-voorbeeld. De weergave hangt af van de Mermaid-ondersteuning en de grootte van het diagram. De volledige tekst blijft doorzoekbaar met Ctrl+F.

## Twee suites vergelijken

Open de map `routes` naast de demo in hetzelfde testprofiel. Vertrouw alleen deze bekende proefmap. Klik in de verkenner met rechts op `First.robot` en kies **Create dependency graph**. Zoek naar `First.robot` en `Second.robot`. De preview bevat alleen het diagram. VS Code meldt een onvolledige analyse afzonderlijk. Beide routes komen bij dezelfde bron uit.

- First.robot → links/Steps.resource → Common.resource → Collections
- Second.robot → rechts/Steps.resource → Common.resource → Collections

Een pijl wijst van importeur naar bron. Het getal bij de pijl is het regelnummer van de import. Volg de pijlen terug om te zien welke suites de bron gebruiken. Een import bewijst geen uitvoering.

Rood met het woord cyclus betekent een terugpad. De grijze stippelrand rond de twee bestanden in los geeft aan dat geen suite de groep bereikt. Bij ontbrekende bronnen kan het bereik onzeker zijn.

Vanaf 0.19.0 staat de [importcontrole](configuration.md#importcontrole-vanaf-060) standaard aan. Een oranje stippelpijl met **geen gebruik** hoort bij één importregel. Controleer ook initialisatie en externe gebruikers. Bij een cyclus blijft de pijl rood met de gebruikstekst erbij. Voor dezelfde markeringen in de terminal gebruik je `robotclaude graph . --usage`. Het diagram wijzigt geen imports.

## Opnieuw genereren

Wijzig in `First.robot` het pad naar `rechts/Steps.resource` zonder op te slaan. Voer de opdracht opnieuw uit. Beide suites wijzen nu naar dezelfde resource. Herstel de wijziging in de suite met Ctrl+Z en maak het diagram opnieuw. De opdracht verwerkt ook onopgeslagen bronnen en laat de Robot-bestanden ongemoeid.

Een ongewijzigd diagram wordt bijgewerkt. Bij eigen tekst of onopgeslagen wijzigingen in het doelbestand stopt de opdracht. Verplaats je eigen bestand na het opslaan of kies een andere uitvoermap. Bij een gewijzigde analyse kun je de opdracht opnieuw uitvoeren.

Controleer vóór delen de relatieve paden, namen en meldingen. Bijzondere tekens in labels verschijnen als een hekje met de hexadecimale tekencode.
