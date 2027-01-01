## MODIFIED Requirements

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

### Requirement: Moment van automatische verwijdering

RobotClaude MUST per werkmap via de keuzelijst `robotclaude.unusedImports.autoRemove` uitsluitend het gekozen moment gebruiken zolang `robotclaude.unusedImports.enabled` aan staat.

#### Scenario: Standaard direct verwijderen
- **WHEN** zonder eigen instellingen de laatste aanroep uit een gebruikte bron verdwijnt
- **THEN** geldt `immediate` en verdwijnt de veilig verwijderbare import na de typestop zonder bevestiging of opslag

#### Scenario: Bestaande voorkeuren
- **WHEN** voor de update expliciet `off` is gekozen en de controle aan staat
- **THEN** blijven markeringen actief zonder automatische verwijdering en blijft de voorkeur ongewijzigd

#### Scenario: Geen toestemming
- **WHEN** de hoofdschakelaar uit staat of de keuze ongeldig is of `off` luidt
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

## ADDED Requirements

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
