## ADDED Requirements

### Requirement: Alle importpaden van het project
RobotClaude MUST alle directe verbindingen van het volledige project tonen zodat invoer en gebruik in beide richtingen te volgen zijn.

#### Scenario: Actieve suite of map
- **WHEN** de gebruiker een enkele suite, map of meerdere resources selecteert
- **THEN** bevat de uitvoer ook onafhankelijke suites buiten de selectie, alle tussenliggende bronnen en elke bekende suite precies één keer

#### Scenario: Meer werkmappen
- **WHEN** meerdere projecten open zijn
- **THEN** bepaalt de gekozen projectroot de scope en blijft elk ander project buiten het diagram

## REMOVED Requirements

### Requirement: Selectie
**Reason**: De gebruiker wil één projectbreed Markdown-bestand zonder interactieve selectie.
**Migration**: Gebruik Create dependency graph en open de gegenereerde Markdown in VS Code.

### Requirement: Importpaden
**Reason**: De gebruiker wil één projectbreed Markdown-bestand zonder interactieve selectie.
**Migration**: Gebruik Create dependency graph en open de gegenereerde Markdown in VS Code.
