# suite-dependencies

## Purpose

Ontwikkelaars zien hoe suites, resources en libraries binnen een project via imports met elkaar verbonden zijn.

## Requirements

### Requirement: Volledig project
RobotClaude MUST vanuit één vertrouwd project lokaal met de beheerde Python-kern het project of de gekozen deelgraaf tonen zonder bronwijzigingen, netwerk, uitvoering van projectcode of laden van onderzochte libraries.

#### Scenario: Geen veilige analyse
- **WHEN** de workspace niet vertrouwd is of de passende runtime ontbreekt
- **THEN** start geen analyse en verklaart de status welke voorwaarde ontbreekt

#### Scenario: Gedeelde bron
- **WHEN** twee suites via verschillende resources dezelfde Common.resource importeren die Collections importeert
- **THEN** verschijnt in Files elke bron eenmaal en wijzen pijlen alleen van directe importeur naar bron

#### Scenario: Losse bestanden
- **WHEN** het project twee losse gelijknamige resources in verschillende mappen bevat
- **THEN** blijven beide herkenbaar via mapkaders of onderscheidende padsegmenten

#### Scenario: Actualiteit
- **WHEN** een gewijzigde editorbuffer afwijkt van de schijf
- **THEN** geldt de buffer en blijven andere projecten buiten beeld

### Requirement: Afwijkende importpaden
RobotClaude MUST cycli en onvolledige analyse herkenbaar houden met lijnstijl of tekst naast kleur.

#### Scenario: Terugpad
- **WHEN** A en B elkaar importeren en C alleen A importeert
- **THEN** zijn beide cyclische pijlen gemarkeerd en blijft de pijl vanuit C gewoon zichtbaar

#### Scenario: Onbekend doel
- **WHEN** een variabel pad, ontbrekende resource of niet-ondersteunde suite voorkomt volledige analyse
- **THEN** blijven bekende paden zichtbaar met een reden voor de beperking en zonder verzonnen verbinding

### Requirement: Importdiepte
RobotClaude MUST vanaf alle geselecteerde bestanden voorwaarts de kortste importafstand bepalen, vóór groepering of uitsluiting.

#### Scenario: Map met submappen
- **WHEN** een map alleen resources bevat waaronder A en een geneste B, met A → B → C → D → E → F en C tot en met F buiten de map
- **THEN** toont 0 alleen A en B inclusief hun relatie, 1 voegt C toe, 2 ook D, 3 ook E en -1 ook F
- **AND** blijven onafhankelijke bestanden buiten de map weg en stopt de analyse ook bij een cyclus

#### Scenario: Enkele suite
- **WHEN** een suite een resource importeert die een library importeert
- **THEN** toont diepte 1 de suite en resource en toont 2 ook de library

#### Scenario: Uitsluitingen
- **WHEN** een resource of library is uitgesloten
- **THEN** verdwijnen die knoop en aansluitende pijlen zonder vervangende verbinding of wijziging aan projectbrede gebruikscontrole

### Requirement: Drie detailniveaus
RobotClaude MUST dezelfde selectie als Folders, Files of Keywords kunnen weergeven.

#### Scenario: Folders
- **WHEN** twee bestanden in één map bronnen in dezelfde andere map importeren
- **THEN** verschijnt één pijl tussen die mappen, blijven libraries apart en veroorzaakt een interne import geen kunstmatige lus

#### Scenario: Files
- **WHEN** een suite en resource beide Login heten
- **THEN** tonen blauwe suites, groene resources en paarse afgeronde libraries herkenbare typen met ook vorm of tekst als onderscheid
- **AND** staan namen zonder .robot, .resource of regelnummers standaard in geneste mapkaders en blijven waarschuwingen herkenbaar

#### Scenario: Keywords
- **WHEN** dezelfde verbinding zeven unieke keywords heeft en New Browser op vijf plaatsen voorkomt, ook met afwijkende spaties, hoofdletters of underscores
- **THEN** toont de pijl bij limiet vijf de vijf frequentste namen, bij gelijke stand alfabetisch, met New Browser (5) en + 2 andere keywords
- **AND** ontbreekt (1), telt een statische aanroep in een lus eenmaal en zijn er geen aparte keywordknopen

#### Scenario: Dubbelzinnige bron
- **WHEN** een aanroep niet betrouwbaar aan één import toe te wijzen is
- **THEN** blijven imports zichtbaar zonder gegokte naam, dubbeltelling of extra onzekerheidslabel voor die aanroep
