## MODIFIED Requirements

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

#### Scenario: Verwerkte wijziging
- **WHEN** een wijziging van de invoegcontext of bron is verwerkt terwijl de suggestielijst openstaat
- **THEN** wordt de verouderde lijst gesloten zonder een gedeeltelijke bewerking

#### Scenario: Resource verwijderd vóór verwerking van het bestandsevent
- **WHEN** een resource na weergave van de suggestie wordt verwijderd en de gebruiker accepteert vóór verwerking van het bestandsevent
- **THEN** kan de volledige bewerking nog een import naar de ontbrekende resource invoegen en is die met één Undo te herstellen

#### Scenario: Eén Undo
- **WHEN** de gecombineerde suggestie wordt teruggedraaid
- **THEN** zowel de oorspronkelijke prefix als de oorspronkelijke Settings zijn terug

#### Scenario: Status tijdens typen
- **WHEN** de gebruiker een prefix typt voor een nog niet geïmporteerde library
- **THEN** is de importstatus herkenbaar en zijn externe referenties met hun lokale installatiestatus te onderscheiden van bruikbare lokale bronnen

#### Scenario: Demo zonder catalogusbestand
- **WHEN** de gebruiker in de demo zonder Collections.json en zonder projectconfiguratie Append To aanvult
- **THEN** voegt de keuze Append To List en Library Collections samen toe
