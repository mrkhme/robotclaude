# Eén projectgraaf voor analyse en weergave

De [RobotCode-proef](../research/dependencies.md) laat referenties en diagnoses bij RobotCode. Bouw de directe pijlen in de beheerde kern op de bestaande projectinventaris. Alleen een lijst met ongebruikte imports zou gebruikte paden missen. Een tweede scan vanuit de editor zou afwijkende bufferinhoud kunnen zien.

Gebruik sterk samenhangende componenten voor cycli en indexeer ook de omgekeerde richting. Doorloop elke knoop hoogstens eenmaal per selectie. Beoordeel bereik vanaf alle suites vóór de selectie en hergebruik de optionele importcontrole met dezelfde parserresultaten. Onvolledige dekking beperkt conclusies.

Een lokale Mermaid-bundel kost extra pakketruimte en vraagt onderhoud. Een externe renderer zou projectgegevens ontvangen. Daarom rendert een afgeschermde webview alleen de door de extensie opgebouwde tekst. Navigatie en export gebruiken de actuele momentopname in de extensie. Een generatienummer alleen kan na herstart terugkeren. Controleer ook het proces en de inhoudsstempel. Toon aantallen argumenten en statische aliassen. Argumentwaarden kunnen geheimen bevatten en blijven buiten de export.
