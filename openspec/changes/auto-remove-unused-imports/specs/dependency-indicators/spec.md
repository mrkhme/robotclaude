## MODIFIED Requirements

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
