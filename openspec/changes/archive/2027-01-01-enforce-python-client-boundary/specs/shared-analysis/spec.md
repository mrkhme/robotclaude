## ADDED Requirements

### Requirement: Publieke opdracht in een project-venv

Het wheel MUST de publieke opdracht zelfstandig leveren in een ondersteunde Robot Framework-venv zonder ontwikkelmap, Node, VS Code of geïnstalleerde RobotCode-analyzer.

#### Scenario: Lokale installatie en gebruik
- **WHEN** de tester het lokale wheel buiten de checkout in een project met geactiveerde `.venv` installeert en een nieuwe terminal met dezelfde venv opent
- **THEN** verwijst `robotclaude` naar die omgeving en werken `--version`, `status`, `check imports .` en `fix imports suite.robot --unused --dry-run` zonder editor
- **AND** de controle gebruikt de projectbronnen, slaat suites in `.venv` over en laat bestanden intact

#### Scenario: Gescheiden omgevingen
- **WHEN** de gebruiker hetzelfde project opent met de geïsoleerde VSIX terwijl de CLI in de project-venv staat
- **THEN** gebruikt de editor zijn eigen gecontroleerde kern en laat de projectinstallatie intact

### Requirement: Expliciete diagnose-invoer per doel

RobotClaude MUST herstel dat een diagnose vereist uitsluitend baseren op passende publieke RobotCode-invoer en mag daarvoor geen analyzer, projectcode of tweede taalserver starten.

#### Scenario: Geldige invoer
- **WHEN** de CLI een actuele stempel en voor het doel passende meldingen van bron `robotcode` met code `KeywordNotFound` of `ResourceNotFound` ontvangt
- **THEN** koppelt Python elk bereik aan de bijbehorende cel en blijft het voorstel zonder `--apply` alleen-lezen

#### Scenario: Vereiste invoer ontbreekt of is ongeldig
- **WHEN** de CLI bij `--apply` een vereiste melding mist of aangeleverde gegevens een verkeerde bron, code, doel, bereik of verouderde stempel bevatten
- **THEN** vermeldt de CLI de beperking per betrokken bestand en blijft dat bestand volledig intact

#### Scenario: Zelfstandig herstel
- **WHEN** zonder diagnosebestand een eenduidig verplaatste gelijknamige resource met passende aanroep of een aantoonbaar ongebruikte geldige import wordt beoordeeld
- **THEN** blijft het passende zelfstandige herstel beschikbaar zonder volledige diagnosedekking te claimen

### Requirement: Dezelfde herstelbeslissing bij gelijke projectinhoud

De CLI en editor MUST voor de vier importvarianten dezelfde Python-beslissing gebruiken inclusief kandidaten, dekking, conflicten, onzekerheden en bewerking.

#### Scenario: Vergelijking met de terminal
- **WHEN** beide routes dezelfde versie, projectinhoud, omgevingsmetadata, instellingen, diagnoses, variant en keuzes krijgen
- **THEN** zijn de beslissingen en resulterende tekst gelijk en kan de editor de hele bewerking met één Undo herstellen

#### Scenario: Late diagnose bij gewijzigde resource
- **WHEN** een onopgeslagen geïmporteerde resource inmiddels een gemist keyword levert terwijl de oude melding nog zichtbaar is
- **THEN** biedt de editor geen overbodige import aan en komt dat overeen met een CLI-kopie met dezelfde opgeslagen inhoud

#### Scenario: Veroudering of procesuitval
- **WHEN** tijdens de bronkeuze een relevante buffer of melding wijzigt of de kern uitvalt
- **THEN** vervalt het volledige betrokken voorstel zonder gedeeltelijke toepassing of lokale herberekening door de client
