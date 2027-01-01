# Eén projectgraaf voor analyse en weergave

De [RobotCode-proef](../research/dependencies.md) laat referenties en diagnoses bij RobotCode. Bouw de directe pijlen in de beheerde kern op de bestaande projectinventaris. Alleen een lijst met ongebruikte imports zou gebruikte paden missen. Een tweede scan vanuit de editor zou afwijkende bufferinhoud kunnen zien.

Gebruik sterk samenhangende componenten voor cycli en indexeer ook de omgekeerde richting. Doorloop elke knoop hoogstens eenmaal per selectie. Beoordeel bereik vanaf alle suites vóór de selectie en hergebruik de optionele importcontrole met dezelfde parserresultaten. Onvolledige dekking beperkt conclusies.

## Besluit voor 0.16.0 · 31 december 2026

De [nieuwe vergelijking](../research/project-graph.md) bouwt voort op het [eerdere diagramonderzoek](../research/dependencies.md). Eén opdracht schrijft het volledige project naar Markdown met Mermaid. Een selectie als filter zou onafhankelijke suites verbergen. De interactieve webview met eigen renderer vervalt om pakketruimte en onderhoud te besparen. Een externe dienst zou projectgegevens ontvangen. VS Code opent de tekst lokaal. De gebruiker kiest zelf een voorbeeldweergave en kan bij renderlimieten de tekst doorzoeken.

Het vaste doel maakt herhaald genereren voorspelbaar. Beperk de uitvoer tot de projectmap en weiger koppelingen en handmatig gewijzigde inhoud. Controleer de inhoud van eerdere uitvoer en vlak voor schrijven ook het proces en de analysestempel. Een generatienummer alleen kan na herstart terugkeren. Toon aantallen argumenten en statische aliassen. Argumentwaarden kunnen geheimen bevatten en blijven buiten het diagram.

## Besluit voor 0.20.0 · 1 januari 2027

Het [volledige project](../user/dependencies.md) blijft de standaard in het palet. De Explorer en editor volgen de gekozen bron vooruit. Bij grote projecten leidt een volledig diagram af van het gekozen pad. De omgekeerde zoekoptie vervalt. De omgekeerde index blijft intern nodig voor cyclusdetectie. Een breedtezoektocht vanaf alle geselecteerde bestanden meet de kortste afstand. Eerder groeperen of uitsluiten zou die afstand veranderen.

Python levert dezelfde Mermaid-tekst voor Markdown en MMD. Het niveau Keywords telt statische aanroepplaatsen, omdat de verzameling gebruikte namen geen frequentie bevat. Alleen eenduidige directe bronnen krijgen labels. De gebruikscontrole blijft onafhankelijk. Een afzonderlijke doelidentiteit naast de inhoudshash voorkomt dat twee gelijknamige selecties elkaar vervangen. Deze markeringen detecteren wijzigingen en zijn geen digitale handtekening.
