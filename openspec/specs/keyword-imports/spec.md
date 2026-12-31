# keyword-imports Specification

## Purpose

Gebruikers herstellen een ontbrekende import bij een getypte of geplakte aanroep met één bewuste keuze in de editor.

## Requirements

### Requirement: Gerichte keuze

Een Quick Fix MUST de bron tonen en uitsluitend na expliciete keuze worden toegepast.

#### Scenario: Na plakken
- **WHEN** een ondersteunde onbekende aanroep één exacte kandidaat heeft
- **THEN** Ctrl+. toont een benoemde importactie en plakken of opslaan alleen wijzigt geen Settings

#### Scenario: Meerdere bronnen
- **WHEN** de gebruiker de tweede van twee gelijknamige kandidaten selecteert
- **THEN** alleen de tweede bron wordt geïmporteerd

#### Scenario: Geen zekerheid
- **WHEN** geen geschikte exacte kandidaat bestaat
- **THEN** RobotClaude biedt geen importactie en maakt geen keyword aan

### Requirement: Import invoegen

De bewerking MUST één passende regel in de Settings van het actieve bestand plaatsen.

#### Scenario: Relatieve resource
- **WHEN** tests/login.robot de bron resources/auth.resource kiest
- **THEN** de Resource-regel verwijst naar ../resources/auth.resource met voorwaartse schuine strepen

#### Scenario: Library
- **WHEN** de gebruiker Collections kiest
- **THEN** de nieuwe Library-regel gebruikt Collections en geen JSON-pad

#### Scenario: Geen Settings
- **WHEN** het bestand met commentaar en daarna Test Cases begint
- **THEN** één Settings-sectie verschijnt na het commentaar voor Test Cases

#### Scenario: Bestaande opmaak
- **WHEN** het document CRLF, commentaar, bestaande imports en vervolgregels bevat
- **THEN** bestaande regels, volgorde en regeleinden blijven intact en de invoeging splitst geen vervolgregel

### Requirement: Veilige toepassing

De gekozen wijziging MUST actueel, enkelvoudig en ongedaan te maken zijn.

#### Scenario: Herhaling
- **WHEN** dezelfde import al vanuit een andere actie is toegevoegd
- **THEN** er verschijnt geen tweede regel

#### Scenario: Verouderde actie
- **WHEN** het doel, de diagnose of de gekozen bron na het openen van de lijst verandert
- **THEN** toepassen laat het document intact en vraagt zo nodig opnieuw te kiezen

#### Scenario: Onbetrouwbare structuur
- **WHEN** twee Settings-secties of een onduidelijke invoegpositie bestaan
- **THEN** geen wijziging wordt gemaakt

#### Scenario: Undo
- **WHEN** de gebruiker de toegepaste Quick Fix één keer ongedaan maakt
- **THEN** de oorspronkelijke tekst inclusief de geplakte aanroep is exact terug en andere bestanden zijn ongewijzigd

### Requirement: Gezamenlijk herstel starten
Fix All Missing Imports MUST op expliciet verzoek alle actuele RobotCode-meldingen voor ontbrekende keywords in het actieve lokale .robot- of .resource-bestand beoordelen.

#### Scenario: Drie ingangen
- **WHEN** de gebruiker Ctrl+. bij een ontbrekend keyword, het opdrachtenpalet of het submenu RobotClaude in het editorcontextmenu gebruikt
- **THEN** dezelfde opdracht beoordeelt ook aanroepen buiten de selectie en laat andere bestanden ongemoeid

#### Scenario: Importcontrole staat uit
- **WHEN** de gebruiker het submenu opent met uitgeschakelde importcontrole
- **THEN** Fix All blijft beschikbaar en Imports controleren blijft uitgeschakeld

#### Scenario: Geen actie gevraagd
- **WHEN** de gebruiker plakt, typt of opslaat
- **THEN** er start geen herstel en de Settings blijven intact

### Requirement: Gezamenlijke bronkeuze
RobotClaude MUST uitsluitend exacte, veilige bronnen uit dezelfde projectmap voorstellen en de gevolgen van de volledige selectie beoordelen.

#### Scenario: Alles eenduidig
- **WHEN** alle ontbrekende aanroepen samen eenduidig oplosbaar zijn met lokale resources en geconfigureerde libraries
- **THEN** worden de imports direct ingevoegd zonder Quick Pick of bevestiging

#### Scenario: Herhaling en indirecte import
- **WHEN** Start Session tweemaal voorkomt en session.resource ook Check Connection via indirect.resource levert
- **THEN** alleen session.resource verschijnt eenmaal als nieuwe import en bestaande imports blijven staan

#### Scenario: Meerdere bronnen
- **WHEN** Reset Account in admin.resource en auth.resource voorkomt
- **THEN** Quick Pick laat de gebruiker expliciet een bron kiezen of overslaan zonder tweede bevestiging

#### Scenario: Onbedoelde bronkeuze
- **WHEN** Log In As Customer ook auth.resource vereist terwijl Reset Account is overgeslagen of aan admin.resource is toegewezen
- **THEN** de gebruiker ziet waarom beide keuzes botsen en kan ze herzien of de betrokken imports weglaten zonder onafhankelijke voorstellen te verliezen

#### Scenario: Bestaande aanroep in gevaar
- **WHEN** een voorgestelde combinatie een bestaande aanroep dubbelzinnig maakt of de bron ervan onzeker maakt
- **THEN** RobotClaude sluit die combinatie uit en vermeldt de reden

#### Scenario: Gedeeltelijk herstel
- **WHEN** achttien van twintig aanroepen oplosbaar zijn en twee geen bekende bron hebben
- **THEN** de editor verwerkt de bruikbare imports direct zonder de onbekende tekst te wijzigen

#### Scenario: Geen bruikbaar voorstel
- **WHEN** er geen veilige imports zijn of de gebruiker alles deselecteert
- **THEN** blijft de tekst intact zonder generieke waarschuwing

#### Scenario: Verplaatste bron
- **WHEN** één ontbrekend pad eenduidig bij een verplaatste resource met passende aanroep hoort
- **THEN** Fix All herstelt de padcel ook zonder diagnose

### Requirement: Bevestigde gezamenlijke bewerking
RobotClaude MUST de actuele selectie zonder extra bevestiging in één herstelbare bewerking toepassen.

#### Scenario: Bevestigen en herstellen
- **WHEN** de gebruiker Fix All kiest en eventuele bronkeuzes maakt
- **THEN** alleen de gekozen Settings-wijziging verschijnt, zo nodig met één nieuwe sectie, met behoud van commentaar, vervolgregels en regeleinden
- **AND** één Undo herstelt de exacte begintekst inclusief onopgeslagen wijzigingen

#### Scenario: Annuleren
- **WHEN** de gebruiker een keuze afbreekt
- **THEN** geen enkele import wordt toegevoegd

#### Scenario: Verouderd of onveilig voorstel
- **WHEN** het doel, relevante diagnoses of bronnen veranderen, de structuur onbetrouwbaar is of schrijven niet mogelijk is
- **THEN** het hele voorstel vervalt zonder gedeeltelijke wijziging en de gebruiker krijgt uitleg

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
Fix All MUST vervangingen en nieuwe imports in het actieve document gezamenlijk beoordelen en na de bronkeuze zonder extra bevestiging toepassen.

#### Scenario: Bron opgesplitst
- **WHEN** twee veilige bronnen samen de vier ontbrekende namen van één verdwenen resource verklaren en een vijfde aanroep een andere import vereist
- **THEN** verschijnen de vervanging van de kapotte regel en de aanvullende imports elk eenmaal en één Undo herstelt de volledige begintekst

#### Scenario: Onzekere toewijzing
- **WHEN** twee paden ontbreken en de aanroepen niet eenduidig aan de regels zijn toe te wijzen
- **THEN** de gebruiker kan de koppeling kiezen of overslaan en onafhankelijke veilige voorstellen behouden

#### Scenario: Gevolgen voor andere aanroepen
- **WHEN** de keuze een cyclus, dubbele zichtbaarheid of onzeker variabelengebruik oplevert
- **THEN** de onveilige combinatie blijft buiten de bewerking met een reden, ook bij volledige keyworddekking

#### Scenario: Verouderde diff
- **WHEN** de gebruiker annuleert of een betrokken bron, diagnose of doel wijzigt vóór toepassing
- **THEN** geen deel van de wijziging wordt toegepast
