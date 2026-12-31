## ADDED Requirements

### Requirement: Standaardkeywords zonder configuratie
RobotClaude MUST alle publieke statisch bekende keywords van de standaardlibraries voor Robot Framework 7.5.1 herkennen zonder projectcatalogus.

#### Scenario: Nieuwe werkmap
- **WHEN** een vertrouwde werkmap zonder configuratie Append To List en Log gebruikt
- **THEN** Collections is als benodigde import beschikbaar en Log krijgt geen BuiltIn-import of dubbele aanvulling

#### Scenario: Onvolledige informatie
- **WHEN** een library dynamische keywords levert of vereiste initialisatiegegevens ontbreken
- **THEN** de status vermeldt de beperking en er verschijnt geen ongeldige kale Library-regel

### Requirement: Voorrang en actualiteit van librarygegevens
RobotClaude MUST expliciete bronkeuzes respecteren en automatisch gevonden gegevens per gekozen omgeving en versie gescheiden houden zonder catalogusbestanden in het project te schrijven.

#### Scenario: Lokale installatie buiten de werkmap
- **WHEN** een interpreter buiten het project veilige metadata voor een geïnstalleerde library biedt zonder projectmanifest
- **THEN** de catalogus toont de herkomst en versie zonder projectcode of de library te laden

#### Scenario: Expliciete bron
- **WHEN** een library zowel expliciet als automatisch beschikbaar is
- **THEN** de bestaande expliciete configuratie heeft voorrang en er verschijnt één bron voor die importidentiteit

#### Scenario: Wisseling of update
- **WHEN** de gebruiker van interpreter wisselt, een pakketversie verandert of handmatig vernieuwen kiest
- **THEN** de catalogus wordt opnieuw beoordeeld en voorstellen uit de oude toestand zijn niet meer toepasbaar

#### Scenario: Verversen mislukt
- **WHEN** metadata onleesbaar is of de omgeving verdwijnt
- **THEN** de status verklaart de beperking, onafhankelijke bronnen blijven bruikbaar en projectbestanden en omgeving blijven intact

#### Scenario: Gelijke invoer
- **WHEN** editor en CLI dezelfde opgeslagen bronnen, instellingen en omgeving gebruiken
- **THEN** de importcontrole geeft dezelfde bevindingen en onzekerheidsredenen
