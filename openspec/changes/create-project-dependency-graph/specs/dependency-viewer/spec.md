## ADDED Requirements

### Requirement: Markdown direct openen
RobotClaude MUST na een geldige opdracht dependency-graph.md opslaan en dit document direct tonen in VS Code.

#### Scenario: Standaardpad
- **WHEN** geen uitvoermap is ingesteld
- **THEN** staat het bestand in de projectroot met één Mermaid-blok, legenda, relatieve paden en analysebeperkingen

#### Scenario: Eigen map
- **WHEN** robotclaude.dependencyGraph.outputDirectory een geldige relatieve projectmap aanwijst
- **THEN** verschijnt het bestand daar en blijft de inhoud projectbreed

#### Scenario: Veilig bijwerken
- **WHEN** opnieuw genereren een ongewijzigde eerdere uitvoer vervangt
- **THEN** weerspiegelt de geopende Markdown de actuele buffers en blijven bronbestanden gelijk

#### Scenario: Gebruikersbestanden beschermen
- **WHEN** het doel handmatige wijzigingen heeft, buiten het project ligt, via een link loopt of de analyse verouderd is
- **THEN** schrijft de extensie niets over bestaande inhoud en krijgt de gebruiker uitleg

#### Scenario: Onveilig label
- **WHEN** een label instructies voor HTML, Mermaid of Markdown bevat
- **THEN** blijft het gewone tekst zonder actieve opdracht of externe verwijzing

## REMOVED Requirements

### Requirement: Interactieve weergave
**Reason**: De gebruiker wil één projectbreed Markdown-bestand zonder interactieve selectie.
**Migration**: Gebruik Create dependency graph en open de gegenereerde Markdown in VS Code.

### Requirement: Bronnavigatie
**Reason**: De gebruiker wil één projectbreed Markdown-bestand zonder interactieve selectie.
**Migration**: Gebruik Create dependency graph en open de gegenereerde Markdown in VS Code.

### Requirement: Markdown bewaren
**Reason**: De gebruiker wil één projectbreed Markdown-bestand zonder interactieve selectie.
**Migration**: Gebruik Create dependency graph en open de gegenereerde Markdown in VS Code.
