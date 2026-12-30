# robotcode-compatibility Specification

## Purpose

De gebruiker kan controleren of RobotClaude met de actieve RobotCode-installatie kan samenwerken en welke meldingen bruikbaar zijn.

## Requirements

### Requirement: Integratiestatus

Het statuscommando MUST de waargenomen beschikbaarheid onderscheiden van daadwerkelijk bewezen compatibiliteit.

#### Scenario: Geen extensie
- **WHEN** RobotCode ontbreekt
- **THEN** de status noemt RobotCode als ontbrekende voorwaarde en geen importactie wordt aangeboden

#### Scenario: Opstarten
- **WHEN** RobotCode aanwezig is maar analyse nog niet aantoonbaar werkt
- **THEN** de status meldt dat analyse nog niet bevestigd is en forceert geen documentwijziging

#### Scenario: Onbekende versie
- **WHEN** de versie buiten de testmatrix ligt
- **THEN** de status noemt de versie als onbeproefd zonder compatibiliteit te claimen

### Requirement: Betrouwbare diagnose

Een herstelvoorstel MUST herleidbaar zijn tot een actuele melding voor exact dezelfde aanroep.

#### Scenario: Bekende melding
- **WHEN** RobotCode een KeywordNotFound voor een herkenbare keywordcel in het huidige bestand meldt
- **THEN** alleen die cel komt voor herstel in aanmerking

#### Scenario: Andere bron
- **WHEN** een andere extensie dezelfde tekst meldt of RobotCode een argumentfout meldt
- **THEN** deze melding leidt niet tot een importactie

#### Scenario: Vervallen melding
- **WHEN** een import de eerste van twee verschillende fouten oplost
- **THEN** de actie voor de eerste verdwijnt en de tweede fout blijft beschikbaar

### Requirement: Samenwerking

RobotClaude MUST bestaande RobotCode-acties ongemoeid laten.

#### Scenario: Gedeeld menu
- **WHEN** een ontbrekende aanroep ook Create Keyword oplevert
- **THEN** de eigen actie vervangt of activeert die actie niet

#### Scenario: Stoppen
- **WHEN** de gebruiker de integratie uitschakelt
- **THEN** RobotClaude laat de editorinhoud ongewijzigd en biedt geen nieuwe imports meer aan
