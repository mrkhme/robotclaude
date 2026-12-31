# import-usage-review Specification

## Purpose

De ontwikkelaar kan mogelijk ongebruikte imports onderzoeken en een bewuste keuze maken zonder dat onzekerheid over hun gebruik wordt verhuld.

## Requirements

### Requirement: Gebruik van imports onderzoeken

RobotClaude MUST Resource- en Library-imports analyseren met inachtneming van relevante afhankelijkheden binnen dezelfde workspacefolder.

#### Scenario: Geen gebruik gevonden
- **WHEN** de analyse voor een Resource- of Library-import geen gebruik vindt en geen relevante onzekerheid vaststelt
- **THEN** wordt de import aangemerkt als 'geen gebruik gevonden'

#### Scenario: Indirect gebruik
- **WHEN** een suite binnen dezelfde workspacefolder via een gedeelde resource een import aantoonbaar gebruikt
- **THEN** wordt dat gebruik meegewogen en wordt de import niet aangemerkt als 'geen gebruik gevonden'

#### Scenario: Analyse onzeker
- **WHEN** relevante dynamische aanroepen, onleesbare afhankelijkheden of niet-ondersteunde syntax verhinderen dat gebruik betrouwbaar kan worden vastgesteld
- **THEN** wordt de import afzonderlijk aangemerkt als 'gebruik niet vast te stellen' met een reden

### Requirement: Meldingen en overzicht

RobotClaude MUST de uitkomsten bij de betreffende importregels tonen en op verzoek een overzicht van de bevindingen geven.

#### Scenario: Waarschuwing in de editor
- **WHEN** voor een import in een geopend bestand geen gebruik is gevonden of gebruik niet kan worden vastgesteld
- **THEN** verschijnt bij de import een melding met de betreffende uitkomst

#### Scenario: Overzicht op verzoek
- **WHEN** de gebruiker het overzicht opvraagt
- **THEN** toont het overzicht de betrokken imports, hun bestanden en het onderscheid tussen beide uitkomsten

#### Scenario: Beperkingen
- **WHEN** een import als 'geen gebruik gevonden' wordt getoond
- **THEN** vermeldt RobotClaude dat initialisatie of gebruik buiten de workspace nog relevant kan zijn en dat de uitkomst geen bewijs van veilige verwijdering is

### Requirement: Bewuste verwijderactie

RobotClaude MUST alleen een expliciete verwijderactie aanbieden voor een actuele import waarvoor geen gebruik is gevonden.

#### Scenario: Preview en bevestiging
- **WHEN** de gebruiker de verwijderactie voor een import kiest
- **THEN** toont RobotClaude vooraf de voorgestelde wijziging en de mogelijke risico's en past die pas na bevestiging toe

#### Scenario: Onzekere analyse
- **WHEN** het gebruik van een import niet kan worden vastgesteld
- **THEN** is de verwijderactie voor die import niet beschikbaar en blijft de import ongewijzigd

#### Scenario: Verouderde analyse
- **WHEN** relevante context na de analyse verandert en de uitkomst niet meer actueel is
- **THEN** wordt de verwijdering niet op basis van die verouderde uitkomst toegepast

#### Scenario: Geen automatische wijziging
- **WHEN** een melding verschijnt of de gebruiker het overzicht opent
- **THEN** worden geen imports verwijderd of markeringen aan bestanden toegevoegd

### Requirement: Beperkte en herstelbare wijziging

Een bevestigde verwijderactie MUST uitsluitend de gekozen import uit het actieve bestand verwijderen en met één Undo te herstellen zijn.

#### Scenario: Eén import verwijderen
- **WHEN** de gebruiker de verwijdering van één import bevestigt
- **THEN** blijven andere imports, andere bestanden en overige bestaande tekst ongewijzigd

#### Scenario: Undo
- **WHEN** de gebruiker de bevestigde verwijdering één keer ongedaan maakt
- **THEN** is de oorspronkelijke inhoud van het actieve bestand exact hersteld

### Requirement: Instelbare importcontrole

RobotClaude MUST de importcontrole per workspacefolder uitschakelbaar maken via `robotclaude.unusedImports.enabled`.

#### Scenario: Standaard uit
- **WHEN** de instelling ontbreekt of uit staat
- **THEN** voert RobotClaude geen importcontrole uit en blijven beide bestaande importroutes beschikbaar

#### Scenario: Uitschakelen
- **WHEN** de gebruiker de controle uitschakelt na een analyse
- **THEN** verdwijnen de bijbehorende meldingen en kunnen eerdere verwijderacties geen bewerking meer uitvoeren
