## MODIFIED Requirements

### Requirement: Gezamenlijke bronkeuze
RobotClaude MUST uitsluitend exacte, veilige bronnen uit dezelfde projectmap voorstellen en de gevolgen van de volledige selectie beoordelen.

#### Scenario: Alles eenduidig
- **WHEN** alle ontbrekende aanroepen samen eenduidig oplosbaar zijn met lokale resources en geconfigureerde libraries
- **THEN** worden de imports direct ingevoegd zonder Quick Pick of bevestiging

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
RobotClaude MUST de actuele selectie zonder extra bevestiging in één herstelbare bewerking toepassen.

#### Scenario: Bevestigen en herstellen
- **WHEN** de gebruiker Fix All kiest en eventuele bronkeuzes maakt
- **THEN** alleen de gekozen Settings-wijziging verschijnt, zo nodig met één nieuwe sectie, met behoud van commentaar, vervolgregels en regeleinden
- **AND** één Undo herstelt de exacte begintekst inclusief onopgeslagen wijzigingen

#### Scenario: Annuleren
- **WHEN** de gebruiker een keuze afbreekt
- **THEN** geen enkele import wordt toegevoegd

#### Scenario: Verouderd of onveilig voorstel
- **WHEN** het doel, relevante diagnoses of bronnen veranderen, de structuur onbetrouwbaar is of schrijven niet mogelijk is
- **THEN** het hele voorstel vervalt zonder gedeeltelijke wijziging en de gebruiker krijgt uitleg

### Requirement: Gecombineerd padherstel
Fix All MUST vervangingen en nieuwe imports in het actieve document gezamenlijk beoordelen en na de bronkeuze zonder extra bevestiging toepassen.

#### Scenario: Bron opgesplitst
- **WHEN** twee veilige bronnen samen de vier ontbrekende namen van één verdwenen resource verklaren en een vijfde aanroep een andere import vereist
- **THEN** verschijnen de vervanging van de kapotte regel en de aanvullende imports elk eenmaal en één Undo herstelt de volledige begintekst

#### Scenario: Onzekere toewijzing
- **WHEN** twee paden ontbreken en de aanroepen niet eenduidig aan de regels zijn toe te wijzen
- **THEN** de gebruiker kan de koppeling kiezen of overslaan en onafhankelijke veilige voorstellen behouden

#### Scenario: Gevolgen voor andere aanroepen
- **WHEN** de keuze een cyclus, dubbele zichtbaarheid of onzeker variabelengebruik oplevert
- **THEN** de onveilige combinatie blijft buiten de bewerking met een reden, ook bij volledige keyworddekking

#### Scenario: Verouderde diff
- **WHEN** de gebruiker annuleert of een betrokken bron, diagnose of doel wijzigt vóór toepassing
- **THEN** geen deel van de wijziging wordt toegepast
