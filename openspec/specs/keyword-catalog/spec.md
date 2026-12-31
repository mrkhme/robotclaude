# keyword-catalog Specification

## Purpose

Beide editorroutes vinden dezelfde lokale keywordbronnen en onderscheiden beschikbare definities van ontbrekende imports.

## Requirements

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

### Requirement: Naamvergelijking

De zoekfunctie MUST exacte treffers en prefixen onderscheiden met behoud van de oorspronkelijke spelling.

#### Scenario: Normalisatie
- **WHEN** de zoekterm log_in_as_customer is
- **THEN** Log In As Customer is een exacte treffer ongeacht hoofdletters, spaties en underscores

#### Scenario: Dubbele naam
- **WHEN** twee verschillende bestanden Log In As Customer bevatten
- **THEN** beide zijn afzonderlijk herkenbaar in stabiele volgorde

#### Scenario: Geen benadering
- **WHEN** het gevraagde keyword een typefout bevat
- **THEN** een ongeveer gelijkende naam geldt niet als exacte match

### Requirement: Zichtbaarheid

De catalogus MUST onveilige of overbodige imports uitsluiten.

#### Scenario: Indirect
- **WHEN** A via B al C importeert
- **THEN** C wordt niet opnieuw aangeboden voor een daaruit beschikbaar keyword

#### Scenario: Cyclus
- **WHEN** de bron rechtstreeks of via een andere resource terugverwijst naar het doel
- **THEN** de bron is niet importeerbaar en de zoekactie eindigt

#### Scenario: Onbeslist
- **WHEN** een dynamisch pad of onleesbare afhankelijkheid de zichtbaarheid onzeker maakt
- **THEN** de betrokken kandidaat wordt geblokkeerd met een reden

#### Scenario: Eigen definitie
- **WHEN** het doel het keyword zelf definieert
- **THEN** er verschijnt geen import voor die naam

### Requirement: Actualiteit

Wijzigingen MUST na verwerking in beide routes zichtbaar zijn.

#### Scenario: Hernoemen
- **WHEN** een keyword in een geopende resource zonder opslaan wordt hernoemd
- **THEN** de nieuwe naam vervangt de oude in de resultaten

#### Scenario: Verwijderen
- **WHEN** de laatst geldige bron wordt verwijderd
- **THEN** na verwerking kan geen van beide routes die bron nog toepassen
