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

#### Scenario: Automatisch verwijderen standaard uit
- **WHEN** zonder eigen instellingen de laatste aanroep uit een gebruikte bron verdwijnt
- **THEN** geldt `autoRemove: off` en blijft de aantoonbaar ongebruikte import gemarkeerd staan na de typestop, Auto Save en handmatig opslaan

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
