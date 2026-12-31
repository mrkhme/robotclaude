## Purpose

Een gebruiker kan na de MVP vrijwillig een model inschakelen om bestaande lokale kandidaten te rangschikken op beschreven intentie.

## ADDED Requirements

### Requirement: Toestemming per verzoek

Modelgebruik MUST standaard uitstaan en apart bevestigd worden voor iedere gegevensoverdracht.

#### Scenario: Standaard
- **WHEN** de gebruiker typt, plakt, opslaat of een lokale import kiest
- **THEN** geen model wordt aangeroepen en de MVP blijft volledig werken

#### Scenario: Voorvertoning
- **WHEN** de gebruiker in een vertrouwde workspace een model kiest
- **THEN** de gebruiker ziet aanbieder, model, invoertekst en kandidaatnamen voor verzending zonder automatische toevoeging van paden, bestanden, argumentwaarden of documentatie

#### Scenario: Weigering
- **WHEN** de gebruiker annuleert in een vertrouwde workspace met beschikbare lokale kandidaten
- **THEN** geen gegevens gaan naar een model en de lokale resultaten blijven beschikbaar

#### Scenario: Geen lokale analyse
- **WHEN** de workspace niet vertrouwd is of de beheerde kern niet beschikbaar is
- **THEN** de editor verklaart de beperking en start geen modelverzoek of bewerking

### Requirement: Begrensd advies

Modeladvies MUST uitsluitend uit opnieuw gecontroleerde bestaande kandidaten bestaan.

#### Scenario: Onbekende uitvoer
- **WHEN** een antwoord een onbekende ID, opdracht, nieuw pad of vrije code bevat
- **THEN** het antwoord wordt verworpen en niets wordt uitgevoerd

#### Scenario: Geldige rangschikking
- **WHEN** het model een geldige kandidaat hoger plaatst
- **THEN** de bron wordt lokaal getoond en de editor verandert pas na een aparte keuze en bevestigde preview

#### Scenario: Verouderd antwoord
- **WHEN** de kandidaat intussen verwijderd is, het doel of de catalogus is gewijzigd of het kernproces is herstart
- **THEN** de voorgestelde wijziging kan niet worden toegepast

### Requirement: Beschikbaarheid en privacy

De gebruiker MUST lokaal kunnen doorgaan zonder blijvende opslag van modelinhoud door RobotClaude.

#### Scenario: Uitval
- **WHEN** een aanvraag verloopt, een limiet bereikt of wordt geannuleerd
- **THEN** lokale resultaten blijven staan zonder automatische nieuwe poging of wisseling van provider

#### Scenario: Logcontrole
- **WHEN** de gebruiker een verzoek voltooit of afbreekt
- **THEN** RobotClaude schrijft geen prompts, antwoorden of credentials naar logs, projectbestanden of telemetrie
