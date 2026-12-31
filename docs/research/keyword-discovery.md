# Keywordgegevens van RobotCode 2.9.0

Na [stap 1](project-imports.md) volgden twee [geïsoleerde runs](../developer/keyword-discovery.md) op Windows x64, VS Code 1.151.1, Python 3.13.17 en Robot Framework 7.5.1. De tweede voegde tijdens de proef ook een gesloten bestand toe. In beide bleef de uitvoeringsmarker afwezig.

| Bron | Publieke editorroute | Besluit |
| --- | --- | --- |
| Probe Local in probe.robot | Document Symbols en completion op Probe, ook na hernoemen naar Probe Renamed | Laat zichtbare namen bij RobotCode |
| Probe Visible uit visible.resource | Completion en Workspace Symbols met bestandsnaam, geen lokaal documentsymbool | Laat zichtbare import bij RobotCode |
| Probe Closed in closed.resource | Alleen Workspace Symbols, afhankelijk van indexmoment | Controleer importeerbaarheid en actualiteit in de kern |
| Probe Unused uit UnusedProbe 1.0 | Geen van de drie leveranciers | Alleen gecontroleerde lokale metadata, geen dynamische inspectie |

## Meetwaarden in ms

De eerste run was gereed na 6600 ms en na herstart na 4566 ms. De tweede na 7190 en 4353 ms. Hieronder de tweede run. Er waren geen oude documentnamen na 1600 ms. Het nieuw geschreven late.resource ontbrak bij de eerste controle na 1600 ms. Na verwijderen van closed.resource en opnieuw 1600 ms was de lijst actueel. Zie ook de [eerdere symbolenproef](robotcode-compatibility.md).

| Fase | Completion | Document | Workspace | Gesloten treffer in Workspace |
| --- | ---: | ---: | ---: | --- |
| Eerste aanvraag | 18 | 2 | 358 | Closed |
| Warm | 13 | 2 | 8 | Closed |
| Onopgeslagen naam | 13 | 1 | 8 | Closed |
| Nieuw bestand | 12 | 1 | 8 | Closed |
| Verwijderd | 19 | 2 | 8 | Late |
| Herstart | 24 | 1 | 462 | Late |
| Warm | 12 | 2 | 8 | Late |
| Onopgeslagen naam | 8 | 1 | 9 | Late |

## CLI en interne toegang

De basis-CLI bood config en profiles (368 ms), analyze ontbrak (332 ms, exit 2). De optionele analyze 2.9.0 met collect-unused meldde de drie Robot-definities als KeywordNotUsed plus KeywordNotFound op Probe (2999 ms, exit 3). Robocop 9.6.1 rapporteerde negen documentatie- en witruimtemeldingen (1332 ms, exit 1). Geen van beide inventariseerde Probe Unused. Gebruik deze diagnoses op vertrouwde invoer voor hun eigen doel. Ze leveren geen volledig register of onopgeslagen editorinhoud.

In het extensiemanifest staan onder robotcode.keywordsTreeView opdrachten voor verversen, invoegen en documentatie. Geen daarvan documenteert een gegevenscontract voor andere extensies. In bundled/libs/robotcode/language_server/robotframework/parts/keywords_treeview.py lezen getDocumentImports (86–119) en getDocumentKeywords (215–237) de interne namespace. getLibraryDocumentation (311–323) gebruikt get_libdoc_for_library_import. Onder bundled/libs/robotcode/robot/diagnostics roept library_doc.py op regel 3365 _import_test_library aan. Dit pad kan Python uitvoeren. Geen van deze interne routes is vrijgegeven of rechtstreeks aangeroepen. Een wijziging van RobotCode vereist herhaling.
