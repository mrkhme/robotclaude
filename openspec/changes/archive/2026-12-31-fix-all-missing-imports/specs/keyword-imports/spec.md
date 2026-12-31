## ADDED Requirements

### Requirement: Gezamenlijk herstel starten
Fix All Missing Imports MUST op expliciet verzoek alle actuele RobotCode-meldingen voor ontbrekende keywords in het actieve lokale .robot- of .resource-bestand beoordelen.

#### Scenario: Drie ingangen
- **WHEN** de gebruiker Ctrl+. bij een ontbrekend keyword, het opdrachtenpalet of het submenu RobotClaude in het editorcontextmenu gebruikt
- **THEN** dezelfde opdracht beoordeelt ook aanroepen buiten de selectie en laat andere bestanden ongemoeid

#### Scenario: Importcontrole staat uit
- **WHEN** de gebruiker het submenu opent met uitgeschakelde importcontrole
- **THEN** Fix All blijft beschikbaar en Imports controleren blijft uitgeschakeld

#### Scenario: Geen actie gevraagd
- **WHEN** de gebruiker plakt, typt of opslaat
- **THEN** er start geen herstel en de Settings blijven intact

### Requirement: Gezamenlijke bronkeuze
RobotClaude MUST uitsluitend exacte, veilige bronnen uit dezelfde projectmap voorstellen en de gevolgen van de volledige selectie beoordelen.

#### Scenario: Alles eenduidig
- **WHEN** alle ontbrekende aanroepen samen eenduidig oplosbaar zijn met lokale resources en geconfigureerde libraries
- **THEN** de volledige diff verschijnt direct zonder Quick Pick

#### Scenario: Herhaling en indirecte import
- **WHEN** Start Session tweemaal voorkomt en session.resource ook Check Connection via indirect.resource levert
- **THEN** alleen session.resource verschijnt eenmaal als nieuwe import en bestaande imports blijven staan

#### Scenario: Meerdere bronnen
- **WHEN** Reset Account in admin.resource en auth.resource voorkomt
- **THEN** Quick Pick laat de gebruiker expliciet een bron kiezen of overslaan en onafhankelijke conflictvrije voorstellen aan- of uitvinken

#### Scenario: Onbedoelde bronkeuze
- **WHEN** Log In As Customer ook auth.resource vereist terwijl Reset Account is overgeslagen of aan admin.resource is toegewezen
- **THEN** de gebruiker ziet waarom beide keuzes botsen en kan ze herzien of de betrokken imports weglaten zonder onafhankelijke voorstellen te verliezen

#### Scenario: Bestaande aanroep in gevaar
- **WHEN** een voorgestelde combinatie een bestaande aanroep dubbelzinnig maakt of de bron ervan onzeker maakt
- **THEN** RobotClaude sluit die combinatie uit en vermeldt de reden

#### Scenario: Gedeeltelijk herstel
- **WHEN** achttien van twintig aanroepen oplosbaar zijn en twee geen bekende bron hebben
- **THEN** Quick Pick vermeldt de onbekende namen met regelnummers en biedt de bruikbare imports aan zonder de onbekende tekst te wijzigen

#### Scenario: Geen bruikbaar voorstel
- **WHEN** er geen veilige imports zijn of de gebruiker alles deselecteert
- **THEN** een melding verklaart het resultaat zonder lege diff of bewerking

### Requirement: Bevestigde gezamenlijke bewerking
RobotClaude MUST alleen de volledige actuele en expliciet bevestigde diff in één herstelbare bewerking toepassen.

#### Scenario: Bevestigen en herstellen
- **WHEN** de gebruiker de diff met alle nieuwe importregels bevestigt
- **THEN** alleen de getoonde Settings-wijziging verschijnt, zo nodig met één nieuwe sectie, met behoud van commentaar, vervolgregels en regeleinden
- **AND** één Undo herstelt de exacte begintekst inclusief onopgeslagen wijzigingen

#### Scenario: Annuleren
- **WHEN** de gebruiker een keuze afbreekt of de preview zonder bevestiging sluit
- **THEN** geen enkele import wordt toegevoegd

#### Scenario: Verouderd of onveilig voorstel
- **WHEN** het doel, relevante diagnoses of bronnen veranderen, de structuur onbetrouwbaar is of schrijven niet mogelijk is
- **THEN** het hele voorstel vervalt zonder gedeeltelijke wijziging en de gebruiker krijgt uitleg
