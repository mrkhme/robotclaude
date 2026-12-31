# Lokale catalogus

## MODIFIED Requirements

### Requirement: Bronnen binnen de projectmap

De catalogus MUST de bronsoort en importidentiteit van iedere kandidaat bewaren.

#### Scenario: Niet geopend
- **WHEN** een ongeopende .resource binnen dezelfde workspacefolder een gewoon keyword definieert
- **THEN** de definitie is met bronpad vindbaar

#### Scenario: Library
- **WHEN** een geldige lokale catalogus Collections aan de bijbehorende Libdoc-JSON koppelt
- **THEN** Append To List is vindbaar met importnaam Collections via de gedeelde Python-kern zonder de onderzochte library te laden of projectcode uit te voeren

#### Scenario: Ongeldige gegevens
- **WHEN** een JSON-bestand kapot is of buiten de map wijst
- **THEN** die bron wordt uitgesloten met een verklaarbare status terwijl geldige bronnen bruikbaar blijven

#### Scenario: Isolatie
- **WHEN** een tweede workspacefolder dezelfde naam bevat
- **THEN** die bron verschijnt niet als kandidaat in de eerste map
