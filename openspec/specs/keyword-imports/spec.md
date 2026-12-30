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
