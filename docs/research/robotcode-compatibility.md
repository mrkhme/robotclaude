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

Bij een nieuwe mislukking meldde de testhost vóór en na Undo `focused: false`, terwijl de bedoelde editor actief was. De documentversie bleef gelijk en er kwam binnen één seconde geen documentevent. Dit wijst op een focusafhankelijke testaansturing, maar bewijst niet de oorzaak van eerdere fouten. Ook een automatische-suggestieproef mislukte zonder vensterfocus; in die run viel een event voor gewijzigde testinstellingen samen met de suggestielijst. De aangepaste proef wacht daarom op het verwerkingsevent van de eigen testinstellingen. Na een verzoek het testvenster op de voorgrond te houden slaagden alle 16 hosttests, waaronder beide routes; er is geen focusmeting van die geslaagde run. Forceer geen focus op het persoonlijke venster.

Bij een latere automatische proef was de vensterfocus vóór en na acceptatie aanwezig, waren de instellingen voor automatische suggesties ingeschakeld en leverde een expliciete aanvraag de verwachte kandidaat; toch bleef de tekst ongewijzigd. Visuele inspectie bevestigde dat geen suggestielijst zichtbaar was. Een experiment zonder expliciete sluiting bij doelwijzigingen slaagde in één gerichte proef en een volledige run met 16 hosttests, maar bevestigt nog geen veilige verwerking van alle verouderde contexten. De oorzaak en vrijgave blijven open.

De oorspronkelijke invalidatie is behouden. Een nieuwe hostproef wijzigt een geopende resource zonder op te slaan en controleert dat een eerder aangeboden suggestie niet wordt ingevoegd. Wanneer de invalidatie voor tekstwijzigingen van andere resources tijdelijk werd verwijderd, voegde deze proef ten onrechte de oude naam en import in. Ook het toevoegen van een import aan de doel-Settings tijdens een open lijst is getest.

Na deze uitbreiding slaagde `npm run verify` met 147 unittests, Robot-fixtures en 19 hosttests. De eerstvolgende matrixrun had 16 geslaagde tests en opnieuw één mislukte automatische suggestie met focus vóór en na acceptatie. Acht daaropvolgende matrixruns met tijdelijke providerlogging slaagden alle 17 tests; omdat logging de timing kan beïnvloeden, verklaart of verhelpt dat de fout niet. Een frequentie voor daadwerkelijk gebruik is niet vastgesteld.

Als proef is `dist/robotclaude.vsix` van broncommit `25cb5e7b13796bbec7f5183c2d8649708a8fae6b` gebouwd en geïnspecteerd. De SHA-256 was `FA73D66123B8F10F35F13D2AC317939E85437F6A4F559CB70554C7B7BD1EC91A`. Installatie in een nieuw geïsoleerd profiel bevestigde RobotClaude 0.5.0 naast RobotCode 2.9.0. De pakketmatrix had 13 geslaagde tests en vier focusfouten; nadat het venster focus verloor zijn de resultaten die geen wijziging verwachten niet betrouwbaar. Dit is geen vrijgegeven of volledig getest pakket. Herhaal de pakketmatrix met blijvende focus.

Een gerichte pakketproef met focuscontroles slaagde daarna voor alle vier Ctrl+Space-combinaties: resource en library, elk met en zonder bestaande Settings. Per geval zijn de volledige tekst, RobotCode-heranalyse, Robot-dry-run en één Undo gecontroleerd. De gebruiker kiest voorlopig voor Ctrl+Space en een proefversie, niet voor MVP-vrijgave. Hetzelfde pakket is buiten Git bewaard in `%USERPROFILE%\RobotClaude-Test\0.5.0-proef-25cb5e7`; de automatische route en volledige pakketmatrix blijven open.

Een latere herhaling van tien gerichte pakkettests strandde uitsluitend op de focusvoorwaarde: het testvenster had geen focus bij de relevante opdrachten. Deze run zegt daarom niets over slagen of falen van de bewerkingen. De volledige pakketmatrix moet met focus worden herhaald.

## Herhaling met 0.5.1

Zie [pakketverslag](mvp-0.5.1.md). De proefversies van 0.5.0 blijven behouden. De nieuwe versie sluit een onvolledige lijst niet meer bij het verlengen van een prefix met letters, cijfers of underscores op dezelfde positie. De editor kan die lijst zelf verversen. De controles bij een gewijzigde bron en een gewijzigde invoegcontext blijven van kracht.
