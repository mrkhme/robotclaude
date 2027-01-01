## Purpose

Gebruikers kunnen per bestand achterhalen welke bronnen RobotClaude voor een keyword kan voorstellen en welke beperking een import verhindert.

## ADDED Requirements

### Requirement: Leesbare CLI
De CLI MUST bronnen per soort groeperen met aantallen, herkomst, lokale status en afzonderlijke aandachtspunten.

#### Scenario: Overzicht en compatibiliteit
- **WHEN** iemand `robotclaude keywords tests/demo.robot` uitvoert
- **THEN** verschijnt leesbare tekst zonder interne velden, geeft `--json` dezelfde informatie als JSON en blijft `catalog` compatibel met bestaande scripts

#### Scenario: Zoeken
- **WHEN** iemand zoekt met `--search "Open Browser"` en twee bronnen overeenkomen
- **THEN** staan beide bronnen apart met hun status en geeft een zoekterm zonder treffers een duidelijke melding

### Requirement: Importkeuzes in de editor
VS Code MUST voor het actieve bestand dezelfde importmogelijkheden als de CLI tonen bij gelijke invoer.

#### Scenario: Onderzoeken
- **WHEN** de gebruiker Keyword Explorer opent
- **THEN** verschijnt een blijvende zijbalk met zoekfunctie, filters voor bronsoort en status, en afzonderlijke redenen voor uitsluiting in plaats van een notificatie

#### Scenario: Onzekere installatie
- **WHEN** alleen een offline referentie bekend is en de interpreter onbekend is
- **THEN** blijft installatie onbekend, is de referentieversie herkenbaar en volgt geen bevestigde importactie of installatie

#### Scenario: Import kiezen
- **WHEN** de gebruiker na zoeken een geldige import bevestigt
- **THEN** valideert RobotClaude de bron opnieuw en herstelt één Undo de hele bewerking. Alleen bekijken of annuleren wijzigt niets

#### Scenario: Actualiteit
- **WHEN** de gebruiker van bestand wisselt of de bronnen vernieuwt
- **THEN** verdwijnen achterhaalde resultaten en acties
