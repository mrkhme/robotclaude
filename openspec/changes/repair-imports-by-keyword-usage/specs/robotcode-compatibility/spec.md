## MODIFIED Requirements

### Requirement: Betrouwbare diagnose

Een herstelvoorstel MUST herleidbaar zijn tot een actuele melding voor exact dezelfde aanroep of Resource-regel.

#### Scenario: Bekende melding
- **WHEN** RobotCode een KeywordNotFound voor een herkenbare keywordcel in het huidige bestand meldt
- **THEN** alleen die cel komt voor herstel in aanmerking

#### Scenario: Andere bron
- **WHEN** een andere extensie dezelfde tekst meldt of RobotCode een argumentfout meldt
- **THEN** deze melding leidt niet tot een importactie

#### Scenario: Vervallen melding
- **WHEN** een import de eerste van twee verschillende fouten oplost
- **THEN** de actie voor de eerste verdwijnt en de tweede fout blijft beschikbaar

#### Scenario: Ontbrekend resourcebestand
- **WHEN** RobotCode ResourceNotFound meldt voor een herkenbare Resource-regel in het actieve document
- **THEN** alleen die regel komt vanuit die melding voor padherstel in aanmerking en actuele KeywordNotFound-meldingen leveren de onderbouwing

#### Scenario: Pad hersteld
- **WHEN** de ResourceNotFound-melding vervalt terwijl de keuze openstaat
- **THEN** het oude voorstel kan geen import meer wijzigen
