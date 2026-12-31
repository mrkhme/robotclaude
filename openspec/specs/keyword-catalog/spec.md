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

### Requirement: Bereik van de projectindex
De catalogus MUST in Quick Fix, aanvullen en Fix All dezelfde geldige bronnen op elke diepte binnen de toegestane projectmap aanbieden.

#### Scenario: Twee verschillende importeurs
- **WHEN** tests/login.robot en other/sub/caller.resource een publiek keyword uit de gesloten resource/n1/s1/login.resource nodig hebben
- **THEN** de acties gebruiken respectievelijk ../resource/n1/s1/login.resource en ../../resource/n1/s1/login.resource

#### Scenario: Inhoud bepaalt de rol
- **WHEN** helpers/a.robot geldig is als resource en helpers/b.robot een Test Cases- of Tasks-sectie bevat
- **THEN** alleen a.robot komt in aanmerking als importbron en b.robot kan zelf imports ontvangen

#### Scenario: Gewijzigde bron
- **WHEN** de editor een onopgeslagen hernoeming in a.robot of een verplaatsing naar een diepere map heeft verwerkt
- **THEN** alleen de actuele naam en locatie zijn bruikbaar binnen dezelfde workspacefolder

### Requirement: Verklaarbare uitsluiting
De catalogus MUST onzekerheid beperken tot de voorstellen waarvan de veiligheid daardoor niet vaststaat.

#### Scenario: Onafhankelijke bron
- **WHEN** een ongebruikte kandidaat een onbekende library importeert en een andere kandidaat onafhankelijk en veilig is
- **THEN** de tweede blijft beschikbaar en de catalogus vermeldt de geblokkeerde bron en dependency

#### Scenario: Onzekerheid in het doel
- **WHEN** een oud importpad of onbekende library in het actieve document de zichtbaarheid van een naam onzeker maakt
- **THEN** de catalogus noemt de oorzaak en voor die naam volgt geen onbewezen toevoeging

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
