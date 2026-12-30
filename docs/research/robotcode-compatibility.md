# RobotCode 2.9.0 op Windows x64
2026-12-30 · VS Code 1.151.1, Node-host 24.22.3, d-biehl.robotcode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. [Protocol](../developer/robotcode-integration.md). Standaardanalyse, python.defaultInterpreterPath en robotcode.python wijzen naar .venv/Scripts/python.exe. Het uitvoerlog bevestigt dit pad. De dry-run en editor accepteren Collections en de lokale resource.

In tests/login.robot gaf openen na 6256 ms twee robotcode / KeywordNotFound op nulgebaseerde regels 5 (4–22) en 6 (4–18), plus DataError voor Log zonder argument op 7 (4–7). In library.robot na 2023 ms. Taal robotframework. In prefix.robot duurde typen 1226 ms en plakken 2019 ms. Create Keyword bleef beschikbaar voor beide namen. Bij invoegen van de bijpassende import verdween alleen de eigen fout en na Undo waren beide terug.

Workspace Symbols vond na één seconde geen van drie gesloten definities. Geopend klopten alle Function-locaties inclusief de twee Reset Account-varianten. Na hernoemen en verwijderen bleven oude locaties zichtbaar. Gebruik voor 03 de lokale index. De exacte diagnose ondersteunt 04.

De publieke lijst gaf 148 items inclusief de proefprovider. In de editor werd Log In As vervangen door Log In As Customer, tegelijk met een nieuwe Settings-sectie met Resource en ../resources/auth.resource. Annuleren, één Undo en acceptatie na door de watcher gesloten lijst behielden steeds de volledige oorspronkelijke tekst. Dit ondersteunt 05 mits bronwijzigingen de lijst sluiten. De proef dekt geen race vóór ontvangst van het bestandsevent.

## Aanvaard risico: verwijderde bron

2026-12-30: met de daadwerkelijke RobotClaude-provider in VS Code 1.151.1 en RobotCode 2.9.0 is gereproduceerd dat een open suggestie nog kan worden geaccepteerd wanneer de resource direct vóór `acceptSelectedSuggestion` wordt verwijderd. De editor voegde zowel de keywordnaam als een Resource-import voor het ontbrekende bestand in. Na verwerking van het bestandsevent sloot de lijst wel en bleef het document ongewijzigd. De gebruiker accepteert specifiek het risico vóór verwerking van het bestandsevent.

De frequentie en duur van dit venster zijn niet gemeten. De proef in `test/host/matrix.cjs` schrijft alleen in een tijdelijke kopie van het testproject. In drie runs met 15 geslaagde hosttests werd de volledige bewerking geaccepteerd en herstelde één Undo de oorspronkelijke tekst. De test accepteert ook dat het bestandsevent de lijst tijdig sluit, maar geen gedeeltelijke bewerking.

Een eerdere run met de raceproef actief liet twee Quick Fix-Undo-asserties falen: de import bleef staan bij `fix-duplicate.robot` en `fix-child.resource`. In de drie herhalingen hierboven slaagden alle Quick Fix-Undo-controles, maar de oorzaak van de eerdere fouten blijft onbekend. Onderzoek dit vóór vrijgave; andere verouderde contexten of gedeeltelijke bewerkingen blijven een blokkade.

Bij een volgende herhaling bleef de import ook bij `fix-login.robot` na Undo staan: 14 tests slaagden en één faalde. Vijf aansluitende runs met tijdelijke focusdiagnostiek slaagden alle 15 tests, waardoor die diagnostiek geen oorzaak opleverde. Het is niet vastgesteld of dit de editorfocus, de testaansturing of de extensie betreft. De vrijgave blijft geblokkeerd.
