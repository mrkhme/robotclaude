# external-keyword-discovery Specification

## Purpose

Ontwikkelaars kunnen achterhalen welk extern pakket een keyword levert, ook als dat pakket lokaal ontbreekt.

## Requirements

### Requirement: Herleidbare externe treffers
De catalogus MUST offline zoeken op keywordnaam en prefix ondersteunen voor Browser, SeleniumLibrary en RequestsLibrary met versiegebonden referentiegegevens.

#### Scenario: Geen projectmanifest
- **WHEN** een gebruiker zonder uv of pyproject.toml zoekt naar New Browser
- **THEN** de catalogus toont Browser, robotframework-browser, referentieversie, herkomst en de lokale beschikbaarheid

#### Scenario: Gelijknamige keywords
- **WHEN** meerdere referentielibraries dezelfde naam aanbieden
- **THEN** elke treffer is afzonderlijk herkenbaar aan library en pakket

### Requirement: Scheiding van referentie en installatie
Een referentietreffer MUST informatief blijven zolang de lokale bron niet als bruikbaar is bevestigd.

#### Scenario: Afwezig of onbekend
- **WHEN** de library ontbreekt of de gekozen interpreter geen uitsluitsel geeft
- **THEN** de gebruiker ziet respectievelijk afwezig of onbekend en de treffer veroorzaakt geen import, installatie, netwerkverzoek of wijziging van de projectomgeving

#### Scenario: Afwijkende versie
- **WHEN** de bekende lokale versie een keyword uit de referentie mist
- **THEN** de lokale gegevens bepalen welke imports bruikbaar zijn en de referentie kan de ontbrekende naam niet als lokaal beschikbaar markeren

#### Scenario: Referentie beschadigd
- **WHEN** de herkomst of integriteit van de referentie niet kan worden bevestigd
- **THEN** de betreffende gegevens worden geweigerd met een reden en bestaande lokale suggesties blijven beschikbaar
