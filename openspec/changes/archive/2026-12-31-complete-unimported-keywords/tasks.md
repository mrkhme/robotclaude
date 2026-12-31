# Tasks

## 1. Context

- [x] 1.1 Controleer het acceptatiebewijs uit 02 en de pure importplanner uit 04 met een fixture waarin twee edits nodig zijn.
- [x] 1.2 Test de prefixrange voor tests, tasks en user keywords, inclusief enkele spaties, toekenning en volgende argumenten.
- [x] 1.3 Test onderdrukking in Settings, opmerkingen, pipe-rijen, templates, lege cellen, argumenten en onzekere cursorposities.
- [x] 1.4 Documenteer ondersteunde cursorposities met een uitvoerbaar voorbeeld en controleer het met Ctrl+Space.

## 2. Suggesties

- [x] 2.1 Registreer de aanvullende provider en test met een vertraagde diagnose dat de prefix al resultaten oplevert.
- [x] 2.2 Toon de bron bij elk label en controleer twee gelijke namen, reeds zichtbare bronnen en behoud van standaard RobotCode-completions.
- [x] 2.3 Verwerk annulering en generatieveranderingen. Test snelle toetsaanslagen en het verwijderen van een bron bij een geopende lijst.
- [x] 2.4 Vergelijk de warme p95 met de meting uit 03 en rapporteer het verschil met en zonder RobotClaude.

## 3. Gecombineerde acceptatie

- [x] 3.1 Combineer prefixvervanging met een niet-overlappende Settings-invoeging. Test beide brontypen met en zonder Settings.
- [x] 3.2 Controleer in de werkelijke editor dat Escape niets invoegt en één Undo na acceptatie de gehele oorspronkelijke tekst terugzet.
- [x] 3.3 Wijzig doel en bron tussen weergave en acceptatie. Controleer het sluiten van de lijst na verwerking en één Undo bij de aanvaarde race met een verwijderde resource. Blokkeer vrijgave bij andere verouderde contexten of gedeeltelijke bewerkingen en documenteer de uitkomst.
- [x] 3.4 Beschrijf beide MVP-routes in README met beperkingen. Controleer de voorbeelden met automatische suggesties én Ctrl+Space.

## 4. MVP-vrijgave

- [x] 4.1 Voer de volledige matrix uit roadmap.md uit met RobotCode, inclusief alle vier combinaties van bron en route. Rapporteer diagnose, exacte tekst en Robot-dry-run per geval.
- [x] 4.2 Draai verify en package offline na setup. Inspecteer de VSIX en herhaal de kernroutes in een schoon profiel zonder ontwikkelmap, credentials of modelprovider.

## 5. Documentatie en oplevering

- [x] 5.1 Schrijf docs/user/autocomplete.md en docs/user/faq.md. Controleer selecteren, annuleren en één Undo. Verifieer dat de FAQ bij ontbrekende suggesties naar de juiste instelling of beperking verwijst.
- [x] 5.2 Voeg de editorproef aan docs/developer/testing.md en de MVP-matrix aan docs/developer/releasing.md toe. Laat alle vier combinaties terugkomen in het releaseverslag.
- [x] 5.3 Controleer README.md, beide startpagina’s, CHANGELOG.md onder Unreleased en relevante ADR’s. Volg alle gewijzigde links en noteer bewijs of gemotiveerde uitzonderingen bij de taken.

Pakket 0.5.0 geïnstalleerd in RobotClaude-Test/0.5.0 buiten de repo. Zes hosttests voor status en Quick Fix en vier completiontests geslaagd, inclusief tekst, herstel, dry-run en Undo. Volgende stap aanvullende lijstinvalidatie en tijdmeting.

2026-12-30: `$env:MATRIX='1'; npm run test:integration` met VS Code 1.151.1 en RobotCode 2.9.0: 12 geslaagd. De echte editor gaf `Log In As Customer` vóór een ontbrekend-keyworddiagnose, naast RobotCode-suggestie `Log`. Twee `Reset Account`-bronnen hadden afzonderlijke labels; na import van één bron verdwenen beide importsuggesties omdat de naam zichtbaar is.

2026-12-30: 13 hosttests geslaagd, inclusief snel typen, wijziging van het doel en verwijdering van een bron bij een open lijst, na verwerking van het bestandsevent. `npm run test:unit -- completion-provider.test.ts` bevestigt afwijzing van geannuleerde en door documentversie of catalogusgeneratie verouderde resultaten. Het interval vóór ontvangst van een bestandsevent blijft onderdeel van 3.3.

2026-12-30: 14 hosttests geslaagd. Warme p95 in twee demoruns: 10,717 / 10,837 ms en 9,656 / 7,637 ms zonder / met RobotClaude-completion. De herhaalde pure catalogusmeting en beperkingen staan in [catalogusmeting](../../../../docs/research/catalog.md#completion-in-de-editor).

**Risico 3.3:** acceptatie direct na het verwijderen van een resource voegde tweemaal toch de naam en een import voor het ontbrekende bestand in. De gebruiker accepteert dit specifieke risico vóór verwerking van het bestandsevent; zie [meetbewijs](../../../../docs/research/robotcode-compatibility.md#aanvaard-risico-verwijderde-bron).

2026-12-30: de raceproef is ingeschakeld en controleert exacte volledige tekst en één Undo, of een tijdig gesloten lijst zonder wijziging. In drie runs van `$env:MATRIX='1'; npm run test:integration` slaagden alle 15 tests; telkens trad de volledige bewerking op en herstelde Undo de oorspronkelijke tekst. Ook alle Quick Fix-Undo-controles slaagden driemaal. De eerdere fouten betroffen `fix-duplicate.robot` en `fix-child.resource`, waarbij de import na Undo bleef staan. Hun oorzaak is onbekend; onderzoek dit vóór vrijgave. Volgende stap: onderzoek de eerdere Undo-fouten en sluit 3.3 pas af met voldoende bewijs; werk daarna 3.4 en de MVP-matrix af.

Aanvullende herhaling: `fix-login.robot` faalde eveneens doordat de import na Undo bleef staan (14 geslaagd, één gefaald). Vijf daaropvolgende runs met tijdelijke focusdiagnostiek slaagden alle 15 tests en gaven daardoor geen oorzaak. De diagnostiek is niet behouden. Hervat met gerichte registratie van actieve editor, vensterfocus en documentversie bij een volgende mislukking; onderscheid testaansturing van productgedrag vóór vrijgave.

2026-12-30: acht herhaalde hostruns met Undo-diagnostiek slaagden; de oorzaak van de eerdere fout blijft onbekend. Een aanvullende run met automatische suggesties na typen slaagde met 16 tests. De gebruikershandleiding en FAQ beschrijven bronkeuze, annuleren, Undo, instellingen en het aanvaarde risico; de completion-hosttests controleren selectie, annuleren en Undo.

2026-12-30: de README beschrijft beide routes en de beperkingen. De hosttest accepteerde het README-voorbeeld `Log In As` automatisch na typen, zonder handmatig openen van de lijst; de bestaande hosttest controleert hetzelfde voorbeeld met Ctrl+Space. Een eerdere herhaling miste incidenteel de kandidaat bij de eerste opvraag. De test vraagt nu opnieuw zolang geen diagnose is ontvangen en vereist nog steeds beide providers vóór de diagnose.

Bij een herhaling bleef de tekst na automatisch typen en `acceptSelectedSuggestion` ongewijzigd, terwijl dezelfde proef eerder slaagde. Een experiment zonder het expliciete sluiten na doelwijziging vertoonde hetzelfde; die productwijziging is teruggedraaid.

Een nieuwe Quick Fix-fout trad op zonder vensterfocus; de doel-editor was actief maar de documentversie bleef na Undo gelijk en er kwam geen documentevent binnen één seconde. Dit wijst op testfocus, maar verklaart eerdere runs niet met zekerheid. Een automatische proef mislukte ook zonder focus en een event voor gewijzigde testinstellingen viel samen met de suggestielijst. De proef wacht nu op het instellingsevent. Zie [meetbewijs](../../../../docs/research/robotcode-compatibility.md#aanvaard-risico-verwijderde-bron).

Na verzoek om het testvenster op de voorgrond te houden slaagde de aangepaste run met 16 tests, inclusief vier Quick Fix-Undo-controles en het README-voorbeeld via automatische aanvulling. De eerdere focusfout is daarmee niet bewezen opgelost; taak 3.3 blijft open tot voldoende bewijs voor vrijgave.

De ontwikkelstartpagina en ADR 002 zijn bijgewerkt; README, CHANGELOG, gebruikersstartpagina en ADR 001 zijn gecontroleerd. De gewijzigde lokale bestandslinks bestaan en de gebruikte ankers zijn gecontroleerd. Taak 5.3 blijft open voor een eindcontrole na de nog ontbrekende releasewijzigingen. Hervat met focusregistratie óók bij geslaagde Undo-proeven en onderscheid daarmee omgevingsfouten van productgedrag; rond vervolgens de volledige MVP-matrix en pakketproef af. Taak 5.2 wacht nog op het daadwerkelijke releaseverslag.

Een latere automatische-suggestieproef mislukte ondanks vensterfocus vóór en na acceptatie, ingeschakelde editorinstellingen en een beschikbare kandidaat; visuele inspectie bevestigde dat de lijst niet werd getoond. Taak 3.4 staat daarom opnieuw open. Een experimentele verwijdering van het sluiten bij doelwijzigingen slaagde eenmaal gericht en eenmaal met 16 hosttests, maar is onvoldoende bewijs voor veilige verwerking van verouderde invoegcontexten. Onderzoek dit vóór vrijgave.

De oorspronkelijke invalidatie is behouden. Extra hostproeven voor een toegevoegde doelimport en een onopgeslagen bronwijziging slaagden; de bronproef faalde aantoonbaar toen de betrokken invalidatie tijdelijk werd uitgezet. `npm run verify` slaagde met 147 unittests en 19 hosttests, maar de volgende matrixrun faalde opnieuw op automatische aanvulling ondanks focus (16/17 geslaagd). Acht latere runs met tijdelijke providerlogging slaagden; dit bewijst geen oplossing.

Een proef-VSIX is gebouwd, geïnspecteerd en in een nieuw geïsoleerd profiel geïnstalleerd. De pakketmatrix had 13 geslaagde tests en vier focusfouten; resultaten zonder blijvende focus zijn niet voldoende voor vrijgave. Exacte pakketgegevens en beperkingen staan in het [meetbewijs](../../../../docs/research/robotcode-compatibility.md#aanvaard-risico-verwijderde-bron). Hervat met focusvaste pakketproeven en onderzoek de incidenteel ontbrekende automatische lijst; houd 3.3, 3.4 en de vrijgave open.

De gebruiker kiest voorlopig Ctrl+Space en een proefversie, geen MVP. De gerichte pakketproef voor alle vier combinaties van bron en bestaande of nieuwe Settings slaagde met focuscontrole, RobotCode-heranalyse, dry-run en Undo. Dezelfde VSIX en een geïsoleerd profiel met demo zijn buiten Git bewaard. De volledige pakketmatrix en automatische suggesties blijven open.

Een latere herhaling van tien gerichte pakketproeven strandde op ontbrekende vensterfocus; er is daardoor geen nieuwe conclusie over de werking. Herhaal deze proeven met blijvende focus.

2026-12-31 · 0.5.1 laat de onvolledige lijst bij verder typen van letters, cijfers en underscores op de oorspronkelijke cursorpositie door VS Code vernieuwen. Daardoor kan een laat sluitcommando deze nieuwe lijst niet meer raken. Bij wijzigingen aan bron, Settings of andere posities blijft de expliciete sluiting behouden. Nieuwe regressietest en alle 17 hostproeven in MATRIX geslaagd. Focus vóór en na alle vier Quick Fix-Undo’s en automatische acceptatie bevestigd. Verwerkte bronverwijdering, onopgeslagen wijziging en toegevoegde doelimport blokkeerden acceptatie. Bij onmiddellijke verwijdering was de volledige bewerking met één Undo teruggedraaid. Resterend bewijs voor 4 en 5 betreft de nieuwe pakketbuild.

## Bewijs

2026-12-31 · 17/17 taken afgerond voor de lokale MVP. Zie [pakketverslag](../../../../docs/research/mvp-0.5.1.md). Verify groen met 148 unitproeven, negen dry-runs en 19 hostproeven. Pakketmatrix tweemaal 17/17 en status zonder RobotCode 1/1. Profiel en Start.cmd buiten Git, eerdere proefversies behouden. Hercontrole links, beide startgidsen, ADR 001/002, README, CHANGELOG en voorbeeld geslaagd. Geen publieke release. Volgende stap uitsluitend lokale vergelijking en testdubbel van 06.
