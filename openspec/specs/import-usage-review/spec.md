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

#### Scenario: Verplaatste en onderliggende bronnen
- **WHEN** een aanroep eenduidig hoort bij ../indirect.resource en elders een oud pad of een onderliggende fout bestaat
- **THEN** blijft de gebruikte regel zonder importmelding en wordt het eigenlijke probleem afzonderlijk zichtbaar

### Requirement: Meldingen en overzicht

RobotClaude MUST alleen ongebruikte, niet-uitgezonderde imports bij de betreffende importregels tonen en op verzoek een overzicht van de bevindingen geven.

#### Scenario: Waarschuwing in de editor
- **WHEN** voor een niet-uitgezonderde import in een geopend bestand geen gebruik is gevonden
- **THEN** verschijnt bij de import een melding met de betreffende uitkomst

#### Scenario: Overzicht op verzoek
- **WHEN** de gebruiker het overzicht opvraagt
- **THEN** toont het overzicht de betrokken imports, hun bestanden en het onderscheid tussen beide uitkomsten

#### Scenario: Beperkingen
- **WHEN** een import als 'geen gebruik gevonden' wordt getoond
- **THEN** vermeldt RobotClaude dat initialisatie of gebruik buiten de workspace nog relevant kan zijn en dat de uitkomst geen bewijs van veilige verwijdering is

#### Scenario: Precies één uitzondering
- **WHEN** de commentaarcel op of de regel direct boven een Resource of Library na weglaten van omringende witruimte exact `# robotclaude.unusedImports.autoRemove: off` bevat
- **THEN** ontbreekt voor die import elke RobotClaude-importmelding, overzichtsvermelding en verwijderactie, ook bij onzeker gebruik of uitgeschakelde automatisering
- **AND** de volgende import wordt weer normaal beoordeeld

#### Scenario: Geen doorwerking
- **WHEN** een lege regel of ander commentaar tussen instructie en import staat of alleen gewoon commentaar aanwezig is
- **THEN** geldt geen uitzondering

#### Scenario: Herhaald toevoegen
- **WHEN** de gebruiker bij meerdere imports een markering plaatst, verwijdert en terugzet
- **THEN** bepaalt telkens de actuele fysieke regel de uitzondering en kan een eerdere actie de beschermde import niet wissen

### Requirement: Bewuste verwijderactie

RobotClaude MUST de handmatige verwijderactie beperken tot een actuele, niet-uitgezonderde import zonder aangetoond gebruik.

#### Scenario: Preview en bevestiging
- **WHEN** de gebruiker handmatig de verwijderactie voor een import kiest
- **THEN** verwijdert RobotClaude de regel direct zonder tweede vraag

#### Scenario: Onzekere analyse
- **WHEN** het gebruik van een import niet kan worden vastgesteld
- **THEN** kan de gebruiker de enkelregelige import via Ctrl+. verwijderen en blijft automatisch verwijderen geblokkeerd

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

### Requirement: Instelbare importcontrole

RobotClaude MUST de achtergrondcontrole per workspacefolder uitschakelbaar maken via `robotclaude.unusedImports.enabled` en een expliciete Fix All eenmalig de benodigde analyse laten uitvoeren.

#### Scenario: Standaard aan
- **WHEN** een gebruiker zonder eigen instellingen een bestand met een aantoonbaar ongebruikte, niet-uitgezonderde import opent
- **THEN** verschijnt een markering en blijft de import bij openen staan

#### Scenario: Standaard uit
- **WHEN** de gebruiker de vroegere standaard expliciet heeft vastgelegd met `enabled: false`
- **THEN** blijven achtergrondcontrole en automatische verwijdering uit en blijven beide bestaande importroutes beschikbaar

#### Scenario: Uitschakelen
- **WHEN** de gebruiker de controle uitschakelt na een analyse
- **THEN** verdwijnen de bijbehorende meldingen en kunnen eerdere verwijderacties geen bewerking meer uitvoeren

#### Scenario: Eenmalige controle
- **WHEN** de gebruiker met uitgeschakelde controle Fix All Imports of Fix All Unused Imports kiest
- **THEN** wordt gebruik voor die opdracht gecontroleerd zonder instellingen te veranderen of blijvende meldingen te activeren

#### Scenario: Automatisch verwijderen standaard uit
- **WHEN** zonder eigen instellingen de laatste aanroep uit een gebruikte bron verdwijnt
- **THEN** geldt `autoRemove: off` en blijft de aantoonbaar ongebruikte import gemarkeerd staan na de typestop, Auto Save en handmatig opslaan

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

#### Scenario: Twee bewerkingen
- **WHEN** de gebruiker de laatste aanroep verwijdert en immediate de import opruimt
- **THEN** sluit de verwijdering waar mogelijk aan bij de open Undo-groep van die invoer

### Requirement: Ongebruikte imports gezamenlijk verwijderen

Fix All Unused Imports en Fix All Imports MUST alle aantoonbaar ongebruikte geldige Resource- en Library-regels samen verwijderen uit uitsluitend het actieve bestand.

#### Scenario: Gemengd gebruik
- **WHEN** twee regels ongebruikt zijn en andere regels indirect gebruikt, onzeker, dynamisch of met het bestaande uitzonderingscommentaar beschermd zijn
- **THEN** verdwijnen uitsluitend de twee ongebruikte regels zonder selectievenster en herstelt één Undo beide

#### Scenario: Gebruik na herstel
- **WHEN** een herstelde resource een eerder ongebruikt lijkende import nodig heeft
- **THEN** behoudt Fix All Imports die import en start de eigen bewerking geen tweede automatische verwijdering

#### Scenario: Geen kandidaten
- **WHEN** geen enkele regel veilig kan verdwijnen en geen andere wijziging nodig is
- **THEN** blijft het document ongewijzigd zonder generieke waarschuwing
