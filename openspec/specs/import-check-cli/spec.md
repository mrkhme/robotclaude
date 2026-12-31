# import-check-cli Specification

## Purpose

Een tester of CI-proces kan zonder VS Code het gebruik van imports in een opgeslagen project controleren.

## Requirements

### Requirement: Alleen-lezen controle
Het pakket `robotframework-robotclaude` MUST `robotclaude check imports <map>` aanbieden voor een lokale projectmap inclusief submappen zonder interactieve vragen, bronwijzigingen, uitvoering van projectcode of netwerkverkeer tijdens de controle.

#### Scenario: Gebruik via een resource
- **WHEN** een suite een keyword via een tussengelegen resource gebruikt
- **THEN** de controle houdt rekening met dat indirecte gebruik en noemt de benodigde import niet ongebruikt

#### Scenario: Leesbare bevinding
- **WHEN** voor een niet-uitgezonderde import geen gebruik is gevonden
- **THEN** de standaarduitvoer toont relatief pad, regelnummer vanaf één, import en de beperking dat verwijdering gevolgen kan hebben

#### Scenario: Bewust behouden import
- **WHEN** de enige ongebruikte import met de uitzondering uit de importcontrole is gemarkeerd en de analyse volledig is
- **THEN** ontbreekt die bevinding in tekst en JSON en is de exitcode 0
- **AND** de controle blijft indirect gebruik en eventuele dekkingsproblemen beoordelen

### Requirement: Verwerkbare uitvoer
De opdracht MUST met `--format json` één versieerbaar JSON-document op standaarduitvoer geven met stabiele volgorde, dekking en afzonderlijke bevindingen. Procesmeldingen gaan naar standaardfout.

#### Scenario: Herhaling
- **WHEN** dezelfde invoer tweemaal wordt gecontroleerd
- **THEN** beide documenten zijn gelijk en onderscheiden geen gevonden gebruik van onzeker gebruik met een reden

#### Scenario: Beperkte dekking zonder bevindingen
- **WHEN** een onleesbare of niet-ondersteunde suite volledige analyse verhindert en geen import kan worden beoordeeld
- **THEN** het document noemt de ontbrekende dekking met de betrokken bron en reden

### Requirement: Voorspelbare exitstatus
De controle MUST een schone volledige analyse, gevonden problemen en onvolledige of mislukte uitvoering onderscheiden.

#### Scenario: Volledig
- **WHEN** alle relevante bronnen zijn beoordeeld
- **THEN** de exitcode is 0 zonder bevindingen en 1 bij minstens één import zonder gevonden gebruik

#### Scenario: Onzeker of ongeldig
- **WHEN** gebruik onzeker is, de scan onvolledig is, configuratie ongeldig is of uitvoering mislukt
- **THEN** de exitcode is 2, ook bij gelijktijdige bevindingen, en de uitvoer legt de oorzaak uit
