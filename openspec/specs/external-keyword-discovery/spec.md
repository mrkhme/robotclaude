# external-keyword-discovery Specification

## Purpose

Ontwikkelaars kunnen achterhalen welk extern pakket een keyword levert, ook als dat pakket lokaal ontbreekt.

## Requirements

### Requirement: Herleidbare externe treffers
De catalogus MUST via de gewone catalogus en IntelliSense zonder apart zoekmenu offline zoeken op keywordnaam en prefix ondersteunen voor Browser, SeleniumLibrary en RequestsLibrary met versiegebonden referentiegegevens.

#### Scenario: Geen projectmanifest
- **WHEN** een gebruiker zonder uv of pyproject.toml zoekt naar New Browser
- **THEN** de catalogus toont Browser, robotframework-browser, referentieversie, herkomst en de lokale beschikbaarheid

#### Scenario: Gelijknamige keywords
- **WHEN** meerdere referentielibraries dezelfde naam aanbieden
- **THEN** elke treffer is afzonderlijk herkenbaar aan library en pakket

### Requirement: Scheiding van referentie en installatie
Een referentietreffer MUST alleen na expliciete keuze in IntelliSense een import kunnen toevoegen als de lokale bron niet is bevestigd.

#### Scenario: Afwezig of onbekend
- **WHEN** de library ontbreekt of de gekozen interpreter geen uitsluitsel geeft
- **THEN** de gebruiker ziet respectievelijk afwezig of onbekend en alleen bij acceptatie verschijnen de naam en de Library-regel in één bewerking, zonder installatie, netwerkverzoek of omgevingswijziging

#### Scenario: Afwijkende versie
- **WHEN** de bekende lokale versie een keyword uit de referentie mist
- **THEN** de lokale gegevens bepalen welke imports bruikbaar zijn en de referentie kan de ontbrekende naam niet als lokaal beschikbaar markeren

#### Scenario: Referentie beschadigd
- **WHEN** de herkomst of integriteit van de referentie niet kan worden bevestigd
- **THEN** de betreffende gegevens worden geweigerd met een reden en bestaande lokale suggesties blijven beschikbaar

#### Scenario: Geen stilzwijgende invoeging
- **WHEN** de lokale bron niet bevestigd is
- **THEN** gebruiken Quick Fix en Fix All de referentie niet en veroorzaakt alleen typen geen wijziging in Settings
