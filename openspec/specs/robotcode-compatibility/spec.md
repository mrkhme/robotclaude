# robotcode-compatibility Specification

## Purpose

De gebruiker kan controleren of RobotClaude met de actieve RobotCode-installatie kan samenwerken en welke meldingen bruikbaar zijn.

## Requirements

### Requirement: Integratiestatus

Het statuscommando MUST de waargenomen beschikbaarheid onderscheiden van daadwerkelijk bewezen compatibiliteit.

#### Scenario: Geen extensie
- **WHEN** RobotCode ontbreekt
- **THEN** de status noemt RobotCode als ontbrekende voorwaarde en geen importactie wordt aangeboden

#### Scenario: Opstarten
- **WHEN** RobotCode aanwezig is maar analyse nog niet aantoonbaar werkt
- **THEN** de status meldt dat analyse nog niet bevestigd is en forceert geen documentwijziging

#### Scenario: Onbekende versie
- **WHEN** de versie buiten de testmatrix ligt
- **THEN** de status noemt de versie als onbeproefd zonder compatibiliteit te claimen

### Requirement: Betrouwbare diagnose

Een herstelvoorstel MUST herleidbaar zijn tot een actuele melding voor exact dezelfde aanroep of Resource-regel.

#### Scenario: Bekende melding
- **WHEN** RobotCode een KeywordNotFound voor een herkenbare keywordcel in het huidige bestand meldt
- **THEN** alleen die cel komt voor herstel in aanmerking

#### Scenario: Andere bron
- **WHEN** een andere extensie dezelfde tekst meldt of RobotCode een argumentfout meldt
- **THEN** deze melding leidt niet tot een importactie

#### Scenario: Vervallen melding
- **WHEN** een import de eerste van twee verschillende fouten oplost
- **THEN** de actie voor de eerste verdwijnt en de tweede fout blijft beschikbaar

#### Scenario: Ontbrekend resourcebestand
- **WHEN** RobotCode ResourceNotFound meldt voor een herkenbare Resource-regel in het actieve document
- **THEN** alleen die regel komt vanuit die melding voor padherstel in aanmerking en actuele KeywordNotFound-meldingen leveren de onderbouwing

#### Scenario: Pad hersteld
- **WHEN** de ResourceNotFound-melding vervalt terwijl de keuze openstaat
- **THEN** het oude voorstel kan geen import meer wijzigen

### Requirement: Samenwerking

RobotClaude MUST bestaande RobotCode-acties ongemoeid laten.

#### Scenario: Gedeeld menu
- **WHEN** een ontbrekende aanroep ook Create Keyword oplevert
- **THEN** de eigen actie vervangt of activeert die actie niet

#### Scenario: Stoppen
- **WHEN** de gebruiker de integratie uitschakelt
- **THEN** RobotClaude laat de editorinhoud ongewijzigd en biedt geen nieuwe imports meer aan

### Requirement: Aantoonbare dekking van keywordgegevens
De compatibiliteitsdocumentatie MUST per ondersteunde RobotCode-versie en bronsoort vermelden welke gegevens via een publieke interface bruikbaar zijn en welke beperkingen gelden.

#### Scenario: Onderscheid per bron
- **WHEN** de vergelijking voor RobotCode 2.9.0 wordt geraadpleegd
- **THEN** staan eigen documentkeywords, zichtbare imports, gesloten resources en een geïnstalleerde maar nergens geïmporteerde library apart vermeld
- **AND** zijn editor, basis-CLI, optionele analyse en lint onderscheiden met versies, invoer, waarnemingen en herhaalstappen

#### Scenario: Actualiteit
- **WHEN** een openbaar toegankelijke route als bruikbaar wordt aangemerkt
- **THEN** het bewijs toont naam, herkomst, dekking, responstijd en gedrag na wijzigingen en herstart voor die route

#### Scenario: Onveilige of interne route
- **WHEN** een route uitsluitend intern bereikbaar is, librarycode kan laden of onvoldoende onderzocht is
- **THEN** de matrix noemt de beperking en geeft die route niet vrij voor productgebruik

#### Scenario: Geen geschikte interface
- **WHEN** geen onderzochte route de benodigde gegevens veilig levert
- **THEN** het besluit benoemt de ontbrekende gegevens en de grens voor statische aanvulling zonder RobotCode-functionaliteit te dupliceren
