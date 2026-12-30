# Tasks

## 1. Gecontroleerde uitgangssituatie

- [x] 1.1 Voer doctor en de tests van 01 uit en leg exacte versies, fixturepad en relevante instellingen vast in docs/research/robotcode-compatibility.md.
- [x] 1.2 Maak twee onafhankelijke ontbrekende aanroepen, een bekende aanroep en een argumentfout. Controleer de uitgangsdiagnoses zonder eigen provider.
- [x] 1.3 Configureer de lokale interpreter voor de testworkspace en verifieer dat dezelfde libraries beschikbaar zijn voor RobotCode en dry-run.

## 2. Detectie

- [x] 2.1 Implementeer status voor ontbrekende, inactieve en onbeproefde installaties. Controleer de status in profielen met en zonder RobotCode.
- [x] 2.2 Lees bestaande en gewijzigde diagnostics. Test waarden, objectcodes, afwijkende bron, foutieve range en URI-wissel met unit tests.
- [x] 2.3 Leg taal-ID, source, code, bereik en tijd tot melding vast voor typen, plakken en openen. Bevestig dat geen fouttekst nodig is.
- [x] 2.4 Voeg in afzonderlijke fixturekopieën een bekende Resource en Library toe. Verifieer verdwijnen van de juiste diagnose, behoud van de andere en terugkeer na Undo.
- [x] 2.5 Herhaal activeren en deactiveren. Controleer met een eventteller dat geen listeners dubbel reageren en beschrijf de statusmeldingen in README.

## 3. Technische beslisproef

- [x] 3.1 Meet publieke symbolen voor geopende en gesloten resources, dubbele namen, hernoemen en verwijderen. Publiceer ontbrekende treffers en de keuze voor 03.
- [x] 3.2 Vergelijk de beschikbare Quick Fixes met de uitgangssituatie. Controleer behoud van Create Keyword indien aangeboden.
- [x] 3.3 Test een tijdelijke completion met extra invoeging in de echte suggestielijst. Registreer tekst vóór en na accepteren, annuleren, bronwijziging en Undo.
- [x] 3.4 Controleer de afwezigheid van proefproviders in de productie-VSIX en leg per vervolgroute een onderbouwd doorgaan- of stopbesluit vast.

## 4. Documentatie en oplevering

- [x] 4.1 Schrijf docs/user/troubleshooting.md met symptomen, statuscommando en herstel bij ontbrekende of inactieve RobotCode. Test de stappen in beide profielen.
- [x] 4.2 Koppel docs/developer/robotcode-integration.md aan docs/research/robotcode-compatibility.md. Laat een tweede uitvoering dezelfde fixture en meetpunten gebruiken. Leg het besluit over symbolen of lokale index vast in docs/decisions met verwijzing naar het bewijs.
- [x] 4.3 Controleer README.md, beide startpagina’s, CHANGELOG.md onder Unreleased en relevante ADR’s. Volg alle gewijzigde links en noteer bewijs of gemotiveerde uitzonderingen bij de taken.

## Bewijs

Doctor, verify, drie unitproeven en twee volledige editorproeven geslaagd. Tweede meting openen 6477/2017 ms, typen 1680 ms, plakken 2028 ms. Zie docs/research/robotcode-compatibility.md en ADR-002. Status getest met RobotCode en met uitgeschakelde extensie in geïnstalleerd pakket. Inactief en onbeproefd via unitproef. Geen proefprovider in productiebundel. Links OK. Ga door met lokale index in 03 en herhaal lijstinvalidatie in 05.
