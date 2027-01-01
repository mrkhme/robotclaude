## ADDED Requirements

### Requirement: Vier varianten via de CLI

RobotClaude MUST de vier varianten zelfstandig via de CLI leveren met dezelfde voorstellen als in de editor bij gelijke invoer en keuzes.

#### Scenario: Opgeslagen demo
- **WHEN** de gebruiker robotclaude fix imports op de demo uitvoert zonder filter of met --missing, --broken of --unused
- **THEN** komt het voorstel overeen met respectievelijk All, Missing, Broken of Unused en blijven bestanden zonder --apply intact
- **AND** bij --apply worden alleen veilige en volledig bepaalde wijzigingen uitgevoerd

### Requirement: Vier opdrachten voor het actieve bestand

RobotClaude MUST via het opdrachtenpalet en het submenu RobotClaude vier opdrachten aanbieden voor het actieve schrijfbare lokale .robot- of .resource-bestand in een vertrouwde map.

#### Scenario: Afzonderlijke opdrachten
- **WHEN** de gebruiker Fix All Missing Imports kiest
- **THEN** blijft bestaand padherstel beschikbaar en worden ontbrekende imports meteen meegenomen zonder onvervangbare of ongebruikte regels te verwijderen
- **WHEN** de gebruiker Fix All Broken Imports kiest
- **THEN** worden alleen kapotte regels hersteld of volgens de verwijderregels opgeruimd
- **WHEN** de gebruiker Fix All Unused Imports kiest
- **THEN** verdwijnen alleen aantoonbaar ongebruikte imports zonder padherstel of toevoegingen

#### Scenario: Compleet herstel
- **WHEN** Fix All Imports een verplaatste resource, een verdwenen resource zonder vervanging, een ontbrekende Collections-import en een ongebruikte geldige import aantreft
- **THEN** wordt het pad hersteld, verdwijnt de verdwenen resource, verschijnt Collections eenmaal en verdwijnt de ongebruikte import in dezelfde bewerking
- **AND** één Undo herstelt exact de onopgeslagen begintekst met commentaar en regeleinden

#### Scenario: Annulering of veroudering
- **WHEN** de gebruiker afbreekt of een relevante bron, diagnose, instelling of buffer tijdens de keuze verandert
- **THEN** wijzigt geen enkele fase het document en bij veroudering krijgt de gebruiker uitleg

### Requirement: Dekking bij bronkeuze

Fix All MUST bij meerdere geldige bronnen de bestaande keuze behouden en per pad tonen hoeveel verschillende ontbrekende namen de bron kan leveren.

#### Scenario: Herhaling en verschillende dekking
- **WHEN** Login tweemaal en Logout eenmaal ontbreken en auth beide namen levert terwijl admin alleen Login levert
- **THEN** toont de keuze voor Login bij auth 2/2 en bij admin 1/2 en kiest RobotClaude geen winnaar
- **AND** de losse Quick Fix voor Login toont beide bronnen direct

#### Scenario: Botsende keuzes
- **WHEN** de gebruiker admin kiest en auth nodig is voor Logout maar ook Login zichtbaar maakt
- **THEN** toont de editor beide paden en de botsende naam en kan de gebruiker de keuze herzien of conflicterende wijzigingen weglaten met behoud van onafhankelijke imports

#### Scenario: Geen twijfel
- **WHEN** alle wijzigingen eenduidig en veilig zijn
- **THEN** volgt geen keuzelijst of extra bevestiging

### Requirement: Kapotte regels opruimen

Fix All Broken Imports en Fix All Imports MUST betrouwbare vervanging voorrang geven boven verwijdering.

#### Scenario: Geen vervanging
- **WHEN** een statische Resource binnen de projectmap aantoonbaar ontbreekt en geen vervanging bestaat
- **THEN** verdwijnt de importregel ook als onbekende aanroepen achterblijven en blijven die aanroepen zelf intact

#### Scenario: Overslaan en onzekerheid
- **WHEN** de gebruiker een vervanging overslaat of een pad onleesbaar, buiten bereik of alleen afwezig in de catalogus is
- **THEN** blijft de regel staan

#### Scenario: Dynamisch pad
- **WHEN** een import via `${ROOT}/login.resource` loopt
- **THEN** laat elke Fix All de regel ongemoeid zonder eigen waarschuwing of keuze voor dat pad en verwerkt onafhankelijke veilige wijzigingen

#### Scenario: Ontbrekende library
- **WHEN** de gekozen omgeving een library aantoonbaar mist
- **THEN** verdwijnt de regel alleen als betrouwbare volledige keywordgegevens en de gebruiksanalyse direct en indirect gebruik uitsluiten
- **AND** bij mogelijke aanroepen of ontbrekende gegevens blijft de regel staan
