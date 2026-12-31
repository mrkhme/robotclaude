# dependency-viewer

## Purpose

Een tester kan grote diagrammen lokaal onderzoeken en een gekozen weergave als projectdocumentatie bewaren.

## Requirements

### Requirement: Interactieve weergave
RobotClaude MUST het project in een eigen VS Code-tabblad openen met zoom, verschuiven, filteren, in- en uitklappen en padmarkering.

#### Scenario: Bron kiezen
- **WHEN** de gebruiker een resource selecteert
- **THEN** lichten de betrokken suites en hun importpaden op en vervagen overige onderdelen

#### Scenario: Overzicht herstellen
- **WHEN** de gebruiker na filteren, zoomen, verschuiven en inklappen het overzicht herstelt
- **THEN** zijn alle projectonderdelen en de legenda weer zichtbaar

### Requirement: Bronnavigatie
RobotClaude MUST alleen bekende lokale bronlocaties binnen het project openen.

#### Scenario: Import openen
- **WHEN** de gebruiker naar een bekende import navigeert
- **THEN** opent het juiste bestand op de betreffende regel

#### Scenario: Onveilig label
- **WHEN** een label Mermaid- of HTML-instructies bevat of het doel ontbreekt
- **THEN** blijft de naam gewone tekst en volgt geen externe of onbekende actie

#### Scenario: Verouderde weergave
- **WHEN** de projectrevisie wijzigt of de kern opnieuw start terwijl een diagram openstaat
- **THEN** de editor vraagt om verversen vóór navigatie of export en schrijft niets op basis van de oude weergave

### Requirement: Markdown bewaren
RobotClaude MUST op expliciet verzoek de gekozen weergave lokaal als Markdown met Mermaid-blok opslaan.

#### Scenario: Gefilterd diagram
- **WHEN** de gebruiker een gefilterde weergave exporteert
- **THEN** bevat het bestand de gekozen knopen en relaties, legenda en beperkingen zonder absolute lokale paden

#### Scenario: Annuleren
- **WHEN** de gebruiker opslaan afbreekt
- **THEN** blijven bestaande bestanden ongewijzigd
