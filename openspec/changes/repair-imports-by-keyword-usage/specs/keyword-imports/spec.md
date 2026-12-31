## ADDED Requirements

### Requirement: Herstelkeuze op een onbekend resourcepad
RobotClaude MUST in suites en resources bij een actuele ontbrekende Resource-import kandidaten tonen op basis van nog onopgeloste keywordaanroepen.

#### Scenario: Totaal andere naam
- **WHEN** oud.resource ontbreekt en authentication.resource vier van vier ontbrekende namen verklaart
- **THEN** Ctrl+. toont het relatieve pad, de vier namen en de dekking en na veilige keuze wijzigt alleen de padcel met behoud van commentaar en opmaak

#### Scenario: Meerdere kandidaten
- **WHEN** meerdere bronnen ten minste één ontbrekende naam verklaren
- **THEN** de gebruiker ziet de dekking per pad, kan kiezen of annuleren en geen bron wordt stilzwijgend toegepast

#### Scenario: Geen onderbouwing
- **WHEN** alleen de bestandsnaam lijkt op de ontbrekende bron
- **THEN** RobotClaude biedt geen vervanging op die grond

### Requirement: Gecombineerd padherstel
Fix All MUST vervangingen en nieuwe imports in het actieve document gezamenlijk beoordelen en alleen na bevestiging van een actuele diff toepassen.

#### Scenario: Bron opgesplitst
- **WHEN** twee veilige bronnen samen de vier ontbrekende namen van één verdwenen resource verklaren en een vijfde aanroep een andere import vereist
- **THEN** de diff toont vervanging van de kapotte regel en de aanvullende imports elk eenmaal en één Undo herstelt de volledige begintekst

#### Scenario: Onzekere toewijzing
- **WHEN** twee paden ontbreken en de aanroepen niet eenduidig aan de regels zijn toe te wijzen
- **THEN** de gebruiker kan de koppeling kiezen of overslaan en onafhankelijke veilige voorstellen behouden

#### Scenario: Gevolgen voor andere aanroepen
- **WHEN** de keuze een cyclus, dubbele zichtbaarheid of onzeker variabelengebruik oplevert
- **THEN** de onveilige combinatie blijft buiten de bewerking met een reden, ook bij volledige keyworddekking

#### Scenario: Verouderde diff
- **WHEN** de gebruiker annuleert of een betrokken bron, diagnose of doel wijzigt vóór bevestiging
- **THEN** geen deel van de wijziging wordt toegepast
