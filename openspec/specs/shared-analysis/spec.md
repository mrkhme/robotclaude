# shared-analysis Specification

## Purpose

Gebruikers krijgen in de editor en via de terminal dezelfde aanvullende importanalyse zonder hun projectomgeving te wijzigen.

## Requirements

### Requirement: Aanvullend gedrag
RobotClaude MUST per ondersteunde versie bestaande RobotCode-functies aan RobotCode overlaten en aanvullende analyseregels in één gedeelde kern onderhouden.

#### Scenario: RobotCode biedt de functie
- **WHEN** RobotCode hetzelfde gedrag in de betreffende interface biedt, ook via een optioneel onderdeel
- **THEN** RobotClaude gebruikt de publieke integratie of verwijst ernaar zonder tweede implementatie of dubbele melding

#### Scenario: Bewezen aanvulling
- **WHEN** de editor en CLI dezelfde opgeslagen bronnen, catalogus, opties en kernversie gebruiken
- **THEN** bronlocaties, bevindingen en redenen voor onzekerheid komen overeen

### Requirement: Instellingen per project
RobotClaude MUST dezelfde projectinstellingen per hoofdmap lezen en bestaande expliciete editorinstellingen behouden.

#### Scenario: Bestaande catalogus
- **WHEN** de gebruiker al libraries in VS Code heeft ingesteld en geen gedeelde configuratie heeft
- **THEN** dezelfde geldige bronnen blijven beschikbaar zonder automatische wijziging van instellingen of projectbestanden

#### Scenario: Afwijkende instellingen
- **WHEN** de editor een gedeelde optie expliciet overschrijft
- **THEN** de editor meldt de effectieve bron van die optie en de CLI gebruikt de projectwaarde

### Requirement: Geïsoleerde uitvoering
De extensie MUST de bijbehorende kern in een eigen versiegebonden omgeving buiten de projectmap gebruiken zonder globale of projectinstallaties te wijzigen.

#### Scenario: Eerste gebruik
- **WHEN** de gebruiker de lokale inrichting bevestigt
- **THEN** alleen de gecontroleerde bijpassende versie wordt geactiveerd en analyse werkt daarna offline zonder ontwikkelmap

#### Scenario: Ontbrekende of beschadigde omgeving
- **WHEN** toestemming ontbreekt, installatie mislukt of de runtimeversie niet past
- **THEN** status blijft beschikbaar met reden en herstelactie, onveilige acties vervallen en RobotCode blijft zelfstandig bruikbaar

#### Scenario: Onvertrouwd project
- **WHEN** de workspace niet vertrouwd is
- **THEN** de extensie start geen kernproces of installatie en legt de beperking uit

### Requirement: Actuele editorresultaten
De extensie MUST de bestaande editoracties behouden en uitsluitend actuele analyse voor de juiste workspacefolder toepassen.

#### Scenario: Niet opgeslagen
- **WHEN** een resource in de editor wordt gewijzigd zonder opslaan
- **THEN** de editor gebruikt de buffer en de CLI blijft de opgeslagen versie zien. Na opslaan en verwerken komen de resultaten overeen

#### Scenario: Verouderde of mislukte aanvraag
- **WHEN** de invoer tijdens analyse wijzigt, een aanvraag vervalt of het proces uitvalt
- **THEN** de editor verwerpt het oude resultaat zonder gedeeltelijke wijziging en kan opnieuw analyseren

#### Scenario: Bestaande bewerkingen
- **WHEN** de gebruiker Quick Fix, aanvullen, Fix All of een toegestane verwijderactie kiest
- **THEN** de toepasselijke bronkeuze, preview, annulering en één Undo blijven werken en geen proces schrijft zelfstandig naar de suite

### Requirement: Herhaalbare oplevering
Elke functionele oplevering MUST de geteste combinatie van VSIX, kern en RobotCode in een blijvend beschikbare geïsoleerde demo bewaren.

#### Scenario: Heropenen na afsluiten
- **WHEN** de gebruiker `Start.cmd` opnieuw opent en de gedocumenteerde CLI-controle uitvoert
- **THEN** beide interfaces werken op dezelfde demo zonder herbouw, persoonlijke profielwijziging of aantasting van eerdere testversies

#### Scenario: Mislukte upgrade
- **WHEN** de nieuwe combinatie de controle niet doorstaat
- **THEN** de laatst werkende combinatie blijft startbaar en de nieuwe versie wordt niet als geslaagd aangeboden
