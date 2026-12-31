# dependency-indicators

## Purpose

Gebruikers herkennen mogelijke opruimkandidaten en zien waar de beschikbare gegevens geen betrouwbare conclusie toelaten.

## Requirements

### Requirement: Gebruik per import
RobotClaude MUST niet-uitgezonderde bevindingen van de ingeschakelde importcontrole per pijl herkenbaar tonen met kleur en tekst of lijnstijl.

#### Scenario: Geen gebruik gevonden
- **WHEN** de controle geen gebruik vindt voor een niet-uitgezonderde Library-regel
- **THEN** krijgt alleen die import de bijbehorende markering met uitleg over mogelijke initialisatie

#### Scenario: Onzeker gebruik
- **WHEN** bij een niet-uitgezonderde import dynamische aanroepen een betrouwbare conclusie verhinderen
- **THEN** blijft onzekerheid herkenbaar met reden en ontbreekt de markering voor geen gebruik

#### Scenario: Controle uit
- **WHEN** robotclaude.unusedImports.enabled uit staat
- **THEN** start het diagram geen gebruikscontrole en blijven gewone importpaden zichtbaar

#### Scenario: Andere revisie
- **WHEN** de gebruiker een bron of de catalogus wijzigt terwijl de analyse loopt
- **THEN** de oude markeringen vervallen en alleen bevindingen voor de nieuwe graaf en instellingen mogen verschijnen

#### Scenario: Beschermde import
- **WHEN** een import de uitzondering uit de importcontrole heeft
- **THEN** blijft de pijl zonder gebruikswaarschuwing zichtbaar en telt het pad mee voor bereikbaarheid

### Requirement: Bereikbaarheid per resource
RobotClaude MUST bereikbaarheid vanaf alle gevonden suites in de workspacefolder beoordelen ongeacht de zichtbare selectie.

#### Scenario: Losse cyclus
- **WHEN** twee resources alleen elkaar importeren en de volledige scan geen pad vanaf een suite vindt
- **THEN** krijgen beide bestanden een herkenbare markering voor onbereikbaarheid en blijven de cyclische pijlen zichtbaar

#### Scenario: Verborgen suite
- **WHEN** een weggefilterde suite indirect een resource importeert
- **THEN** blijft die resource bereikbaar

#### Scenario: Onvolledig beeld
- **WHEN** een onopgeloste import een pad kan verbergen
- **THEN** wordt de betrokken bereikbaarheid als onzeker weergegeven en blijft alle broncode intact
