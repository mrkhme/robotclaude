# Imports volgen in een diagram

Open de vertrouwde [demo](getting-started.md). Een pijl wijst van het bestand met de import naar de bron. Je kunt bij één suite beginnen of een heel project bekijken.

- **Eén suite of resource** · Rechtsklik in de Explorer op `tests/demo.robot` en kies **Create dependency graph → Keywords → 2 Up to 2 steps**. Je kunt ook het menu **RobotClaude** van de actieve Robot-editor gebruiken. VS Code opent `.graphs/tests-demo-keywords-depth-2.md`.
- **Een map** · Rechtsklik op de map en kies het niveau en de diepte. Alle suites en resources in de map en submappen zijn startpunten, ook als je een ander project in de editor hebt geopend.
- **Het hele project** · Druk Ctrl+Shift+P en kies **Create dependency graph**. Bevestig **Files** en **-1 All dependencies** met tweemaal Enter. VS Code opent `.graphs/project-files-depth-all.md`. Escape annuleert bij beide keuzes. Bij meerdere projectmappen bepaalt het actieve bestand het project. Krijg je de melding “Open a file in the project you want to generate a dependency graph for.”, open dan een bestand in het gewenste project en herhaal de opdracht.

Gebruik Ctrl+Shift+V voor een Markdown-voorbeeld. De weergave hangt af van de Mermaid-ondersteuning en de grootte van het diagram. De tekst blijft doorzoekbaar met Ctrl+F. Kies voor een zelfstandig Mermaid-bestand [uitvoerformaat MMD](configuration.md#projectdiagram).

## Niveau en diepte kiezen

| Niveau | Wat je ziet |
| --- | --- |
| Folders | Eén pijl per richting tussen mappen, met libraries apart. Imports binnen één map vormen geen lus. |
| Files | Knopen tonen de naam zonder typevoorvoegsel. Suites zijn blauw met een dubbele zijrand, resources groen met een enkele rand en libraries paars met afgeronde hoeken. De mapkaders helpen gelijknamige bestanden uit elkaar te houden. |
| Keywords | Dezelfde bestanden met de meest gebruikte keywords op de pijlen. |

De diepte telt vanaf het dichtstbijzijnde startbestand. **0 Within selection** houdt alleen verbindingen binnen de selectie en is bij één bestand uitgeschakeld. **1 Direct dependencies** voegt directe bronnen toe. **2 Up to 2 steps** en **3 Up to 3 steps** volgen respectievelijk twee en drie importstappen. **-1 All dependencies** volgt alle bereikbare bronnen, ook bij cycli. Groeperen en [uitsluiten](configuration.md#projectdiagram) gebeuren daarna. Als je een tussenbestand verbergt, blijft een verder gelegen bron op dezelfde afstand staan zonder vervangende pijl.

Een label als `New Browser (5)` betekent vijf aanroepplaatsen in het importerende bestand. Een aanroep in een lus telt eenmaal. Bij één aanroep zie je alleen de naam. De meest voorkomende namen staan vooraan, bij gelijke aantallen op alfabet. Van zeven namen zie je standaard vijf en `+ 2 andere keywords`. Voor librarykeywords zoals New Browser is statische catalogusinformatie nodig. Bij een dubbelzinnige of indirecte bron blijft de import zichtbaar zonder die keywordnaam. Een ontbrekend label zegt op zichzelf niets over het gebruik van de import.

## Twee suites vergelijken

Open de map `routes` naast de demo in hetzelfde testprofiel. Vertrouw alleen deze bekende proefmap. Open `First.robot` en kies via het opdrachtenpalet **Create dependency graph** met tweemaal Enter. Zoek naar **First** en **Second**. Beide routes komen bij dezelfde bron uit.

- First → Steps in links → Common → Collections
- Second → Steps in rechts → Common → Collections

Rood met het woord **cyclus** betekent een terugpad. De onderbroken rand rond de twee bestanden in **los** geeft aan dat geen suite de groep bereikt. Bij ontbrekende bronnen kan het bereik onzeker zijn. VS Code meldt een onvolledige analyse afzonderlijk. Voor regelnummers gebruik je de [CLI](cli.md) met `--level files --format json`. Het veld `line` begint bij nul.

Vanaf 0.19.0 staat de [importcontrole](configuration.md#importcontrole-vanaf-060) standaard aan. Een oranje stippelpijl met **geen gebruik** hoort bij één importregel. Controleer ook initialisatie en externe gebruikers. Bij een cyclus blijft de pijl rood met de gebruikstekst erbij. Voor dezelfde markeringen in de terminal gebruik je `robotclaude graph . --usage`. Het diagram wijzigt geen imports.

## Opnieuw genereren

Wijzig in `First.robot` het pad naar `rechts/Steps.resource` zonder op te slaan. Herhaal de paletopdracht met tweemaal Enter. Beide suites wijzen nu naar dezelfde resource. Herstel de wijziging in de suite met Ctrl+Z en maak het diagram opnieuw. De opdracht verwerkt ook onopgeslagen bronnen en laat de Robot-bestanden ongemoeid.

Een ongewijzigd diagram wordt bijgewerkt. Bij eigen tekst of onopgeslagen wijzigingen in het doelbestand stopt de opdracht. Verplaats je eigen bestand na het opslaan of kies een andere uitvoermap. Bij een gewijzigde analyse kun je de opdracht opnieuw uitvoeren.

Controleer vóór delen de relatieve paden, namen en meldingen. Bijzondere tekens in labels verschijnen als een hekje met de hexadecimale tekencode.

## Overstappen naar 0.20.0

De paletopdracht behoudt de naam `robotclaude.createDependencyGraph`. Gebruik deze voor je sneltoets naar het hele project. De Explorer en het editormenu volgen voortaan de aangeklikte selectie. De oude `dependency-graph.md` blijft staan. Pas verwijzingen naar dit bestand aan voor de nieuwe uitvoermap en bestandsnaam. Een expliciet ingestelde uitvoermap blijft gelden, ook de lege waarde voor de projectroot. In de terminal vervalt `--impact`. Gebruik `--dependencies` voor voorwaartse imports. Wil je gebruikers van een bron zien, open dan het hele project en volg de binnenkomende pijlen.
