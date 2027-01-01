# Lokale bronnen
Vanaf 0.11.0 is voor de standaardlibraries geen configuratie nodig. RobotClaude leest de interpreter uit robotcode.python of python.defaultInterpreterPath. Kies een volledig lokaal pad naar python.exe. Gebruik **RobotClaude: Status** voor de beschikbare metadata en beperkingen. Een pakketnaam alleen zegt niets over keywords. Dynamische libraries zoals Remote en libraries met verplichte constructorargumenten leveren geen kale imports op. [Bronformaat en grenzen](../developer/automatic-catalog.md).

## Expliciete bron

Een expliciete vermelding heeft voor die naam voorrang, ook als het opgegeven bestand onleesbaar is. Een instelling in VS Code vervangt de expliciete lijst uit pyproject.toml. Andere namen blijven automatisch beschikbaar. Gebruik voor deze optionele proef een kopie van examples/demo en kopieer test/fixtures/Collections.json naar de hoofdmap van die kopie. Laat de geïsoleerde demo op de ingebouwde catalogus staan. Voeg in de werkruimte-instellingen (JSON) deze eigenschap toe.

```json
{
  "robotclaude.libraries": [
    {"name":"Collections","libdoc":"Collections.json"}
  ]
}
```

Open tests/demo.robot en kies RobotClaude: Catalogus. Verwacht Collections en resources/auth.resource. Bij een onleesbaar pad herstel je Collections.json ten opzichte van de projectmap. Kies voor RobotCode de interpreter waarin de module beschikbaar is. De beheerde kern leest de beschrijving zonder de module te laden.

Alleen lokale Libdoc 4 JSON met module-identiteit, inits zonder vereiste argumenten en keywords met tags is ondersteund. Resources gebruiken gewone Engelstalige koppen en statische paden met /. Onbekende imports kunnen voorstellen blokkeren. Controleer de reden via het cataloguscommando.

## Importcontrole vanaf 0.6.0

Standaard staat de controle uit. Open de demo in het afzonderlijke testprofiel met RobotCode. Zoek in VS Code met Ctrl+, naar `@id:robotclaude.unusedImports.enabled`. Vink de instelling onder Werkruimte aan of voeg in de JSON-instellingen `"robotclaude.unusedImports.enabled": true` toe.

1. Open tests/demo.robot. Voeg in Settings onder de bestaande import de regel `Resource    ../resources/auth.resource` toe. Laat de testcase ongewijzigd.
2. Wacht op **Geen gebruik gevonden** van RobotClaude. Open met Ctrl+Shift+P **RobotClaude: Imports controleren**. Kies een melding om naar de regel te gaan. Openen wijzigt niets.
3. Druk op de toegevoegde regel Ctrl+. en kies **RobotClaude · Import verwijderen**. De regel verdwijnt direct. De session.resource-import blijft staan. Eén Ctrl+Z herstelt de toegevoegde regel.
4. Zet de instelling uit. De meldingen en verwijderactie verdwijnen zonder herstart. Ctrl+. voor ontbrekende imports en Ctrl+Space blijven werken.

De controle telt ook indirecte aanroepen in lokale Engelstalige suites en resources. Voor libraries geldt de ingebouwde of expliciete catalogus. Bij twijfel zie je de reden alleen via **Imports controleren**. Ctrl+. op een enkelregelige import biedt dan **Import verwijderen (gebruik onzeker)**. Controleer eerst zelf of je de import nodig hebt. Dat kan gebeuren bij dynamische aanroepen, variabelensecties, aliassen of onbekende bronnen. Ook een tekst in een argument kan een melding onderdrukken.

Geen gevonden gebruik garandeert geen veilige verwijdering. Controleer initialisatie en gebruikers buiten de onderzochte map, inclusief uitgesloten bouw- en omgevingsmappen. Bij wijzigingen na het openen van Quick Fix kan de actie vervallen. Controleer dan opnieuw.

Vanaf 0.7.0 staat **Imports controleren** ook in het submenu RobotClaude van de editor. De schakelaar geldt alleen voor die controle. [Fix All Missing Imports](auto-import.md#fix-all-missing-imports) werkt ook wanneer deze uitstaat.

## Gedeelde catalogus vanaf 0.8.0

Voeg in pyproject.toml in de geopende hoofdmap deze tabel toe of vul de bestaande tabel aan.

```toml
[tool.robotclaude]
libraries = [{ name = "Collections", libdoc = "Collections.json" }]
```

De [CLI](cli.md) en de editor beginnen met een lege lijst en lezen daarna de projectwaarde. Een expliciete VS Code-instelling vervangt de hele lijst, ook bij `[]`. Verwijder de expliciete instelling op alle niveaus om de projectwaarde te gebruiken. Bekijk de effectieve bron via **RobotClaude: Status**. Sla de buffers op en gebruik dezelfde hoofdmap en pakketversie voor een vergelijking. De schakelaars voor aanvullen en importmeldingen gelden alleen in de editor.

## Markdown vanaf 0.9.0

Voor [Robot en Markdown wisselen](robot-markdown.md) kun je per optie een voorkeur delen in pyproject.toml in de geopende projectmap. Met dit voorbeeld wordt ook de inhoud van Settings getoond. De technische sectieregel blijft verborgen.

```toml
[tool.robotclaude.markdown]
hideSettings = false
```

De CLI en editor gebruiken per sleutel eerst de standaard en daarna de projectwaarde. In de editor heeft een expliciete waarde zoals `"robotclaude.markdown.hideSettings": true` voorrang. De instelling van de map gaat boven die van de werkruimte en vervolgens die van de gebruiker. Ook `false` telt. Gebruik uitsluitend booleans. De diff vermeldt de expliciete editoropties. Voor een bestaande Markdown-indeling geldt herstel vóór nieuwe opmaak.

| Sleutel na `robotclaude.markdown.` | Standaard | Effect bij aan |
| --- | --- | --- |
| generateTitle | aan | Bestandsnaam als titel |
| generateSectionHeadings | aan | Kop bij elke zichtbare sectie |
| generateTestHeadings | aan | Kop per test of taak |
| generateKeywordHeadings | aan | Kop per zichtbaar keyword |
| generateTableOfContents | uit | Links naar gegenereerde secties, tests en keywords |
| hideSettings | aan | Verberg alle Settings |
| hideVariables | uit | Verberg alle Variables |
| hideKeywords | uit | Verberg alle Keywords |
| hideTags | uit | Verberg tags met vervolgregels |
| hideSetupTeardown | uit | Verberg setup en teardown met vervolgregels |
| hideTechnicalHeaders | aan | Verberg Robot-sectieregels |
| hideDocumentation | uit | Verberg Documentation en [Documentation] met vervolgregels |

Een verborgen sectie verbergt ook haar kop en details. Alle verborgen code blijft leesbaar in de bron en blijft uitvoerbaar. Gebruik dit nooit voor geheimen.

## Projectdiagram

[Create dependency graph](dependencies.md) schrijft standaard `dependency-graph.md` in de hoofdmap van het gekozen project. Stel voor een andere locatie in de werkruimte of per projectmap bijvoorbeeld het volgende in.

```json
{
  "robotclaude.dependencyGraph.outputDirectory": "docs/diagrammen"
}
```

De opdracht maakt ontbrekende submappen aan en opent `docs/diagrammen/dependency-graph.md`. Gebruik een relatief pad binnen het project, zonder `..`, symbolische koppelingen of junctions. De bestandsnaam ligt vast. Verwijder de instelling om terug te keren naar de hoofdmap. Eerdere bestanden blijven op hun eigen plek.

## Automatisch verwijderen

Vanaf 0.14.0 kies je per vertrouwde werkmap met RobotCode een waarde voor `robotclaude.unusedImports.autoRemove`. Hiervoor moet `robotclaude.unusedImports.enabled` aan staan.

| Waarde | Effect |
| --- | --- |
| `off` (standaard) | Alleen handmatig via Quick Fix. |
| `immediate` | Na 650 ms rust verdwijnt een eerder gebruikte import als de laatste aantoonbare aanroep weg is. Een nieuwe import blijft staan. |
| `onManualSave` | Ctrl+S verwijdert alle geschikte imports in het opgeslagen bestand. |
| `onAutoSave` | Alleen bij automatische opslag door VS Code, bijvoorbeeld na vertraging of focusverlies. |

Bij `immediate` telt vanaf 0.17.1 ook een aanroep uit de offline catalogus mee wanneer het pakket ontbreekt en er geen gelijknamige lokale bron is. Een lege testcase na het wissen van de laatste stap mag. Bij een half getypte aanroep of een geïnstalleerde library zonder betrouwbare keywordgegevens blijft de import staan. De offline lijst geeft geen toestemming voor opruimen bij opslaan.

Automatisch verwijderen gebeurt zonder preview. Eén Ctrl+Z herstelt de verwijderde imports. Bij `immediate` kan dezelfde Ctrl+Z ook de zojuist gewiste aanroep herstellen. Heeft de editor de vorige bewerking al afgesloten, druk dan nogmaals Ctrl+Z. Bij twijfel over de analyse of als de opslagcontrole een seconde kost, blijven de regels staan. Controleer vooral initialisatie en gebruik buiten de map.

Zet `# robotclaude.unusedImports.autoRemove: off` direct boven één import of achter die import met minstens twee spaties ertussen om die uit te zonderen van de gebruikscontrole, ook bij handmatig controleren, in de CLI en in het diagram. Witruimte rond de markering mag. Een lege regel of ander commentaar ertussen verbreekt de uitzondering. De verbinding in het diagram blijft bestaan. Zie de [proef](getting-started.md#automatisch-opruimen).
