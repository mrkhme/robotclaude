# import-impact

## Purpose

Een tester kan voor een voorgenomen wijziging de mogelijke gevolgen voor suites en resources onderzoeken.

## Requirements

### Requirement: Selectie
RobotClaude MUST het actieve bestand, een of meer Explorer-bestanden, een map met submappen en een library als startpunt ondersteunen.

#### Scenario: Map
- **WHEN** een suite buiten de gekozen map via twee resources in submappen dezelfde bron importeert
- **THEN** toont de impactanalyse ook die suite binnen dezelfde workspacefolder en telt haar één keer

#### Scenario: Meervoudige selectie
- **WHEN** de gebruiker twee bestanden kiest
- **THEN** omvat de uitkomst de gezamenlijke impact van beide bestanden

#### Scenario: Gewijzigde selectie
- **WHEN** een bestand tijdens de aanvraag verdwijnt of de selectie meerdere workspacefolders omvat
- **THEN** de editor vraagt om een actuele selectie in één map en presenteert geen verouderde impact

### Requirement: Importpaden
RobotClaude MUST zowel onderliggende imports als bovenliggende gebruikers met tussenliggende stappen opvraagbaar maken.

#### Scenario: Impact van library
- **WHEN** twee suites via een resource met een cyclus dezelfde library bereiken
- **THEN** eindigt de analyse met beide suites, de tussenliggende imports en het aantal unieke suites

#### Scenario: Uitgaande imports
- **WHEN** de gebruiker afhankelijkheden van de actieve suite opvraagt
- **THEN** toont het diagram haar directe en indirecte imports zonder andere suites die alleen een bron delen

#### Scenario: Geen bekend pad
- **WHEN** geen suite de selectie aantoonbaar bereikt en de scan onvolledig is
- **THEN** vermeldt de uitkomst nul bekende suites en de beperking zonder afwezigheid van impact te garanderen
