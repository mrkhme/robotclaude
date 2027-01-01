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

### Requirement: Vier varianten via de CLI

RobotClaude MUST de vier varianten zelfstandig via de CLI leveren met dezelfde voorstellen als in de editor bij gelijke invoer en keuzes.

#### Scenario: Opgeslagen demo
- **WHEN** de gebruiker robotclaude fix imports op de demo uitvoert zonder filter of met --missing, --broken of --unused
- **THEN** komt het voorstel overeen met respectievelijk All, Missing, Broken of Unused en blijven bestanden zonder --apply intact
- **AND** bij --apply worden alleen veilige en volledig bepaalde wijzigingen uitgevoerd

### Requirement: Vier opdrachten voor het actieve bestand

RobotClaude MUST via het opdrachtenpalet en het submenu RobotClaude vier opdrachten aanbieden voor het actieve schrijfbare lokale .robot- of .resource-bestand in een vertrouwde map.

#### Scenario: Afzonderlijke opdrachten
- **WHEN** de gebruiker Fix All Missing Imports kiest
- **THEN** blijft bestaand padherstel beschikbaar en worden ontbrekende imports meteen meegenomen zonder onvervangbare of ongebruikte regels te verwijderen
- **WHEN** de gebruiker Fix All Broken Imports kiest
- **THEN** worden alleen kapotte regels hersteld of volgens de verwijderregels opgeruimd
- **WHEN** de gebruiker Fix All Unused Imports kiest
- **THEN** verdwijnen alleen aantoonbaar ongebruikte imports zonder padherstel of toevoegingen

#### Scenario: Compleet herstel
- **WHEN** Fix All Imports een verplaatste resource, een verdwenen resource zonder vervanging, een ontbrekende Collections-import en een ongebruikte geldige import aantreft
- **THEN** wordt het pad hersteld, verdwijnt de verdwenen resource, verschijnt Collections eenmaal en verdwijnt de ongebruikte import in dezelfde bewerking
- **AND** één Undo herstelt exact de onopgeslagen begintekst met commentaar en regeleinden

#### Scenario: Annulering of veroudering
- **WHEN** de gebruiker afbreekt of een relevante bron, diagnose, instelling of buffer tijdens de keuze verandert
- **THEN** wijzigt geen enkele fase het document en bij veroudering krijgt de gebruiker uitleg

### Requirement: Dekking bij bronkeuze

Fix All MUST bij meerdere geldige bronnen de bestaande keuze behouden en per pad tonen hoeveel verschillende ontbrekende namen de bron kan leveren.

#### Scenario: Herhaling en verschillende dekking
- **WHEN** Login tweemaal en Logout eenmaal ontbreken en auth beide namen levert terwijl admin alleen Login levert
- **THEN** toont de keuze voor Login bij auth 2/2 en bij admin 1/2 en kiest RobotClaude geen winnaar
- **AND** de losse Quick Fix voor Login toont beide bronnen direct

#### Scenario: Botsende keuzes
- **WHEN** de gebruiker admin kiest en auth nodig is voor Logout maar ook Login zichtbaar maakt
- **THEN** toont de editor beide paden en de botsende naam en kan de gebruiker de keuze herzien of conflicterende wijzigingen weglaten met behoud van onafhankelijke imports

#### Scenario: Geen twijfel
- **WHEN** alle wijzigingen eenduidig en veilig zijn
- **THEN** volgt geen keuzelijst of extra bevestiging

### Requirement: Kapotte regels opruimen

Fix All Broken Imports en Fix All Imports MUST betrouwbare vervanging voorrang geven boven verwijdering.

#### Scenario: Geen vervanging
- **WHEN** een statische Resource binnen de projectmap aantoonbaar ontbreekt en geen vervanging bestaat
- **THEN** verdwijnt de importregel ook als onbekende aanroepen achterblijven en blijven die aanroepen zelf intact

#### Scenario: Overslaan en onzekerheid
- **WHEN** de gebruiker een vervanging overslaat of een pad onleesbaar, buiten bereik of alleen afwezig in de catalogus is
- **THEN** blijft de regel staan

#### Scenario: Dynamisch pad
- **WHEN** een import via `${ROOT}/login.resource` loopt
- **THEN** laat elke Fix All de regel ongemoeid zonder eigen waarschuwing of keuze voor dat pad en verwerkt onafhankelijke veilige wijzigingen

#### Scenario: Ontbrekende library
- **WHEN** de gekozen omgeving een library aantoonbaar mist
- **THEN** verdwijnt de regel alleen als betrouwbare volledige keywordgegevens en de gebruiksanalyse direct en indirect gebruik uitsluiten
- **AND** bij mogelijke aanroepen of ontbrekende gegevens blijft de regel staan
