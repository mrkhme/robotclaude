# Eén projectgraaf voor analyse en weergave

De [RobotCode-proef](../research/dependencies.md) laat referenties en diagnoses bij RobotCode. Bouw de directe pijlen in de beheerde kern op de bestaande projectinventaris. Alleen een lijst met ongebruikte imports zou gebruikte paden missen. Een tweede scan vanuit de editor zou afwijkende bufferinhoud kunnen zien.

Gebruik sterk samenhangende componenten voor cycli en indexeer ook de omgekeerde richting. Doorloop elke knoop hoogstens eenmaal per selectie. Beoordeel bereik vanaf alle suites vóór de selectie en hergebruik de optionele importcontrole met dezelfde parserresultaten. Onvolledige dekking beperkt conclusies.

## Besluit voor 0.16.0 · 31 december 2026

De [nieuwe vergelijking](../research/project-graph.md) bouwt voort op het [eerdere diagramonderzoek](../research/dependencies.md). Eén opdracht schrijft het volledige project naar Markdown met Mermaid. Een selectie als filter zou onafhankelijke suites verbergen. De interactieve webview met eigen renderer vervalt om pakketruimte en onderhoud te besparen. Een externe dienst zou projectgegevens ontvangen. VS Code opent de tekst lokaal. De gebruiker kiest zelf een voorbeeldweergave en kan bij renderlimieten de tekst doorzoeken.

Het vaste doel maakt herhaald genereren voorspelbaar. Beperk de uitvoer tot de projectmap en weiger koppelingen en handmatig gewijzigde inhoud. Controleer de inhoud van eerdere uitvoer en vlak voor schrijven ook het proces en de analysestempel. Een generatienummer alleen kan na herstart terugkeren. Toon aantallen argumenten en statische aliassen. Argumentwaarden kunnen geheimen bevatten en blijven buiten het diagram.
