## MODIFIED Requirements

### Requirement: Volledig project
RobotClaude MUST via uitsluitend Create dependency graph altijd één vertrouwde workspacefolder lokaal via de beheerde Python-kern als Mermaid-diagram tonen zonder bronwijzigingen, netwerk, uitvoering van projectcode of laden van onderzochte libraries.

#### Scenario: Geen veilige analyse
- **WHEN** de workspace niet vertrouwd is of de passende runtime ontbreekt
- **THEN** er start geen projectanalyse en de status verklaart welke voorwaarde ontbreekt

#### Scenario: Gedeelde bron
- **WHEN** twee suites via verschillende resources dezelfde Common.resource importeren die Collections importeert
- **THEN** verschijnt iedere bron één keer met een herkenbaar type en wijzen alleen directe pijlen van importeur naar bron

#### Scenario: Losse bestanden
- **WHEN** een resource geen imports heeft en een gelijknamig bestand in een andere submap staat
- **THEN** zijn beide afzonderlijk zichtbaar met onderscheidende paden

#### Scenario: Actualiteit
- **WHEN** een import in een gewijzigde editorbuffer bij verversen afwijkt van de schijf
- **THEN** geldt de buffer en blijven bestanden uit andere workspacefolders buiten beeld
