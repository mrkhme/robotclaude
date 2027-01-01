# dependency-viewer

## Purpose

Een tester kan de volledige projectgraaf lokaal openen en delen als Markdown met Mermaid.

## Requirements

### Requirement: Markdown direct openen
RobotClaude MUST na een geldige editoropdracht het gekozen diagram veilig opslaan en direct openen.

#### Scenario: Standaardpad
- **WHEN** de gebruiker voor het project Files met diepte -1 kiest zonder eigen instellingen
- **THEN** opent .graphs/project-files-depth-all.md met uitsluitend een Mermaid-blok en een onzichtbare integriteitsmarkering

#### Scenario: Eigen map
- **WHEN** outputDirectory een geldige relatieve projectmap aanwijst en outputFormat MMD is
- **THEN** verschijnt daar een .mmd-bestand met zelfstandige Mermaid-syntax zonder Markdown-omheining

#### Scenario: Veilig bijwerken
- **WHEN** dezelfde scope, hetzelfde niveau en dezelfde diepte opnieuw worden gegenereerd zonder tijdstempel
- **THEN** vervangt de actuele uitvoer alleen een intacte eerdere generatie voor dat doel en blijven bronnen gelijk

#### Scenario: Gebruikersbestanden beschermen
- **WHEN** het doel handmatige of onopgeslagen wijzigingen heeft, buiten het project ligt, via een link loopt of de analyse verouderd is
- **THEN** schrijft de extensie niets over bestaande inhoud en krijgt de gebruiker uitleg in beide formaten

#### Scenario: Onveilig label
- **WHEN** een label instructies voor HTML, Mermaid of Markdown bevat
- **THEN** blijft het gewone tekst zonder actieve opdracht of externe verwijzing

### Requirement: Bediening per ingang
RobotClaude MUST via Create dependency graph de locatie van de opdracht respecteren.

#### Scenario: Explorer
- **WHEN** de gebruiker rechtsklikt op een projectroot, map, suite of resource, ook met een ander project actief
- **THEN** bepaalt het aangeklikte item de selectie met alle submappen en biedt elk submenu Folders, Files en Keywords de dieptes -1 All dependencies, 0 Within selection, 1 Direct dependencies, 2 Up to 2 steps en 3 Up to 3 steps
- **AND** is 0 bij één bestand uitgeschakeld en start de laatste klik direct de generatie zonder dialoog

#### Scenario: Commandopalet
- **WHEN** de gebruiker via Ctrl+Shift+P de ene zichtbare graafopdracht start
- **THEN** geldt het hele actieve project en volgen keuzes voor niveau en diepte met Files en -1 vooraf geselecteerd
- **AND** bevestigt tweemaal Enter de standaardkeuzes en schrijft annuleren bij beide stappen niets

#### Scenario: Geen actief project
- **WHEN** geen actief project bepaalbaar is
- **THEN** verschijnt “Open a file in the project you want to generate a dependency graph for.” zonder projectkeuze of uitvoer

### Requirement: Zeven instellingen
RobotClaude MUST onder robotclaude.dependencyGraph de instellingen outputDirectory (.graphs), outputFormat (MD of MMD, standaard MD), timestamp (false), groupByFolder (true), excludeLibraries ([]), excludeResources ([]) en maxKeywordsPerEdge (5) aanbieden.

#### Scenario: Naamgeving
- **WHEN** timestamp aan staat en twee generaties binnen dezelfde seconde plaatsvinden
- **THEN** blijven beide bestanden behouden met datum, tijd, onderscheidende scope, niveau, depth-all of depth-0 tot en met depth-3 en passende extensie

#### Scenario: Filters
- **WHEN** groupByFolder uit staat, een librarynaam en een projectrelatief resourcepatroon zijn uitgesloten en de limiet twee is
- **THEN** ontbreken mapkaders in Files en Keywords, blijven overige libraries zichtbaar en toont elke pijl hoogstens twee namen met tellingen en zo nodig het aantal overige namen
