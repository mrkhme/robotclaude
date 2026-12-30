## Purpose

De ontwikkelaar kan tijdens typen een bekend keyword uit een nog niet geïmporteerde bron kiezen en direct gebruiken.

## ADDED Requirements

### Requirement: Alleen keywordposities

Suggesties MUST beperkt blijven tot ondersteunde keywordcellen met een niet-lege prefix.

#### Scenario: Zonder diagnose
- **WHEN** de gebruiker in een test, task of user keyword een prefix typt voordat RobotCode een fout meldt
- **THEN** passende nog niet zichtbare kandidaten verschijnen met bronsoort en herkomst

#### Scenario: Toekenning
- **WHEN** na een eenvoudige resultaattoekenning de keywordcel wordt aangevuld
- **THEN** de toekenning en bestaande argumenten blijven ongewijzigd

#### Scenario: Andere cel
- **WHEN** de cursor in een argument, commentaar, declaratie, Settings, template of pipe-rij staat
- **THEN** er verschijnt geen RobotClaude-importsuggestie

#### Scenario: Zichtbaar keyword
- **WHEN** RobotCode een al beschikbare definitie kan aanvullen
- **THEN** RobotClaude dupliceert deze niet als import

### Requirement: Gecombineerde bewerking

Het accepteren MUST de gekozen spelling en bijbehorende import in één herstelbare handeling invoegen.

#### Scenario: Resource
- **WHEN** de gebruiker Log In As Customer uit auth.resource accepteert
- **THEN** de volledige prefix wordt vervangen en precies de gekozen resource wordt toegevoegd

#### Scenario: Library
- **WHEN** de gebruiker Append To List uit Collections accepteert
- **THEN** de naam en de Library-regel verschijnen samen zonder extra argumenten

#### Scenario: Annuleren
- **WHEN** de gebruiker de suggestielijst sluit
- **THEN** de getypte prefix blijft staan zonder import

#### Scenario: Verouderde suggestie
- **WHEN** de bron of invoegcontext niet meer geldig is
- **THEN** geen gedeeltelijke bewerking blijft achter

#### Scenario: Eén Undo
- **WHEN** de gecombineerde suggestie wordt teruggedraaid
- **THEN** zowel de oorspronkelijke prefix als de oorspronkelijke Settings zijn terug
