## MODIFIED Requirements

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
