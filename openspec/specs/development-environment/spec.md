# development-environment Specification

## Purpose

Ontwikkelaars kunnen dezelfde lokale omgeving herstellen, testen en verpakken zonder hun persoonlijke editorprofiel te veranderen.

## Requirements

### Requirement: Lokale installatie

De installatie MUST alle projectspecifieke afhankelijkheden lokaal beheren.

#### Scenario: Nieuwe clone
- **WHEN** een ontwikkelaar met Git, Node, npm en VS Code npm ci en npm run setup uitvoert
- **THEN** de build, Python-testomgeving en testhost zijn bruikbaar zonder globale pakketinstallatie of profielwijziging

#### Scenario: Herhaling
- **WHEN** setup opnieuw draait
- **THEN** versies blijven gelijk en bestaande gebruikersbestanden blijven intact

#### Scenario: Ontbrekende runtime
- **WHEN** een benodigde runtime niet lokaal beschikbaar of op te halen is
- **THEN** doctor meldt de component en een lokale herstelstap zonder systeeminstallatie

### Requirement: Projectskills

Skills MUST op projectniveau beschikbaar en controleerbaar zijn.

#### Scenario: Herkomst
- **WHEN** een skill wordt toegevoegd
- **THEN** naam, bron, revisie, licentie en eventuele aanpassing zijn terug te vinden bij het project

#### Scenario: Ontbrekende toestemming voor distributie
- **WHEN** een externe skill niet meegeleverd mag worden
- **THEN** setup geeft dit expliciet aan en kopieert geen onbeoordeelde bestanden

### Requirement: Verificatie en distributie

De ontwikkelaar MUST een aantoonbaar werkende desktop-extensie kunnen maken.

#### Scenario: Host
- **WHEN** F5 de testomgeving opent
- **THEN** het statuscommando toont dat RobotClaude geladen is

#### Scenario: Fout in test
- **WHEN** een vereiste test faalt
- **THEN** verify geeft een foutstatus en noemt de falende stap

#### Scenario: Pakket
- **WHEN** de lokale VSIX wordt geïnstalleerd in een leeg testprofiel
- **THEN** het statuscommando werkt zonder de ontwikkelmap en het pakket bevat geen skills, testdata, sleutels of Python-omgeving
