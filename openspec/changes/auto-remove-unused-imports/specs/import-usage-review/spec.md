## MODIFIED Requirements

### Requirement: Meldingen en overzicht

RobotClaude MUST de niet-uitgezonderde uitkomsten bij de betreffende importregels tonen en op verzoek een overzicht van de bevindingen geven.

#### Scenario: Waarschuwing in de editor
- **WHEN** voor een niet-uitgezonderde import in een geopend bestand geen gebruik is gevonden of gebruik niet kan worden vastgesteld
- **THEN** verschijnt bij de import een melding met de betreffende uitkomst

#### Scenario: Overzicht op verzoek
- **WHEN** de gebruiker het overzicht opvraagt
- **THEN** toont het overzicht de betrokken imports, hun bestanden en het onderscheid tussen beide uitkomsten

#### Scenario: Beperkingen
- **WHEN** een import als 'geen gebruik gevonden' wordt getoond
- **THEN** vermeldt RobotClaude dat initialisatie of gebruik buiten de workspace nog relevant kan zijn en dat de uitkomst geen bewijs van veilige verwijdering is

#### Scenario: Precies één uitzondering
- **WHEN** de regel direct boven een Resource of Library na weglaten van omringende witruimte exact `# robotclaude.unusedImports.autoRemove: off` bevat
- **THEN** ontbreekt voor die import elke RobotClaude-importmelding, overzichtsvermelding en verwijderactie, ook bij onzeker gebruik of uitgeschakelde automatisering
- **AND** de volgende import wordt weer normaal beoordeeld

#### Scenario: Geen doorwerking
- **WHEN** een lege regel of ander commentaar tussen instructie en import staat of alleen gewoon commentaar aanwezig is
- **THEN** geldt geen uitzondering

### Requirement: Bewuste verwijderactie

RobotClaude MUST de handmatige verwijderactie met bevestiging beperken tot een actuele, niet-uitgezonderde import waarvoor geen gebruik is gevonden.

#### Scenario: Preview en bevestiging
- **WHEN** de gebruiker handmatig de verwijderactie voor een import kiest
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


## ADDED Requirements

### Requirement: Moment van automatische verwijdering

RobotClaude MUST per werkmap via de keuzelijst `robotclaude.unusedImports.autoRemove` uitsluitend het gekozen moment gebruiken zolang `robotclaude.unusedImports.enabled` aan staat.

#### Scenario: Geen toestemming
- **WHEN** de hoofdschakelaar uit staat of de keuze ontbreekt, ongeldig is of `off` luidt
- **THEN** vervallen geplande acties en verwijdert RobotClaude niets automatisch

#### Scenario: Laatste aanroep verdwijnt
- **WHEN** bij `immediate` de laatste aanroep uit een gebruikte bron verdwijnt en de invoer kort stabiel blijft
- **THEN** verdwijnt de bijbehorende import zonder opslaan
- **AND** bij een resterende andere aanroep uit dezelfde bron blijft de import staan

#### Scenario: Nog geen gebruik
- **WHEN** bij `immediate` een gebruiker een bestand opent, een ongebruikte import toevoegt of de laatste aanroep binnen de typestop herstelt
- **THEN** blijven de imports staan

#### Scenario: Automatische opslag
- **WHEN** bij `onAutoSave` VS Code na vertraging of focusverlies automatisch opslaat
- **THEN** verdwijnen alle geschikte imports uit dat document bij die opslag en blijven ze bij handmatig opslaan staan

#### Scenario: Handmatige opslag
- **WHEN** bij `onManualSave` de gebruiker zelf opslaat
- **THEN** verdwijnen alle geschikte imports uit dat document bij die opslag en blijven ze bij Auto Save staan

### Requirement: Veilige automatische bewerking

RobotClaude MUST zonder bevestiging uitsluitend actuele niet-uitgezonderde Resource- en Library-regels zonder gevonden gebruik verwijderen in het betrokken schrijfbare document van een vertrouwde lokale werkmap.

#### Scenario: Geen betrouwbare kandidaat
- **WHEN** indirect gebruik, onzekerheid, onvolledige invoer, verlopen wachttijd of een gewijzigde analysecontext verwijdering verhindert
- **THEN** blijft de betrokken import staan zonder vertraagde bewerking op basis van het oude resultaat

#### Scenario: Samen herstellen
- **WHEN** meerdere imports tegelijk verdwijnen
- **THEN** blijven andere tekst, regeleinden en bestanden intact en herstelt één Undo alle verwijderde regels exact
- **AND** eigen wijzigingen, Undo, Redo en aansluitende Auto Save zonder nieuwe gebruikerswijziging starten geen nieuwe verwijdering
