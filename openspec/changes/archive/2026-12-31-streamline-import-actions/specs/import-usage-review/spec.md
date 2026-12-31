## MODIFIED Requirements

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

#### Scenario: Verplaatste en onderliggende bronnen
- **WHEN** een aanroep eenduidig hoort bij ../indirect.resource en elders een oud pad of een onderliggende fout bestaat
- **THEN** blijft de gebruikte regel zonder importmelding en wordt het eigenlijke probleem afzonderlijk zichtbaar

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

#### Scenario: Herhaald toevoegen
- **WHEN** de gebruiker bij meerdere imports een markering plaatst, verwijdert en terugzet
- **THEN** bepaalt telkens de actuele fysieke regel de uitzondering en kan een eerdere actie de beschermde import niet wissen

### Requirement: Bewuste verwijderactie

RobotClaude MUST de handmatige verwijderactie beperken tot een actuele, niet-uitgezonderde import waarvoor geen gebruik is gevonden.

#### Scenario: Preview en bevestiging
- **WHEN** de gebruiker handmatig de verwijderactie voor een import kiest
- **THEN** verwijdert RobotClaude de regel direct zonder tweede vraag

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

Een gekozen verwijderactie MUST uitsluitend de gekozen import uit het actieve bestand verwijderen en met één Undo te herstellen zijn.

#### Scenario: Eén import verwijderen
- **WHEN** de gebruiker de verwijdering van één import kiest
- **THEN** blijven andere imports, andere bestanden en overige bestaande tekst ongewijzigd

#### Scenario: Undo
- **WHEN** de gebruiker de verwijdering één keer ongedaan maakt
- **THEN** is de oorspronkelijke inhoud van het actieve bestand exact hersteld

### Requirement: Veilige automatische bewerking

RobotClaude MUST zonder bevestiging uitsluitend actuele niet-uitgezonderde Resource- en Library-regels zonder gevonden gebruik verwijderen in het betrokken schrijfbare document van een vertrouwde lokale werkmap.

#### Scenario: Geen betrouwbare kandidaat
- **WHEN** indirect gebruik, onzekerheid, onvolledige invoer, verlopen wachttijd of een gewijzigde analysecontext verwijdering verhindert
- **THEN** blijft de betrokken import staan zonder vertraagde bewerking op basis van het oude resultaat

#### Scenario: Samen herstellen
- **WHEN** meerdere imports tegelijk verdwijnen
- **THEN** blijven andere tekst, regeleinden en bestanden intact en herstelt één Undo alle verwijderde regels exact
- **AND** eigen wijzigingen, Undo, Redo en aansluitende Auto Save zonder nieuwe gebruikerswijziging starten geen nieuwe verwijdering

#### Scenario: Twee bewerkingen
- **WHEN** de gebruiker de laatste aanroep verwijdert en immediate de import opruimt
- **THEN** de eerste Undo herstelt de import en de tweede Undo de aanroep
