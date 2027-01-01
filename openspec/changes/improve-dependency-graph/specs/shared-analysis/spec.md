## MODIFIED Requirements

### Requirement: Zelfstandig Python-product

RobotClaude MUST alle zelfstandige functionaliteit eerst via het Python-pakket en de publieke CLI leveren en dezelfde implementatie vanuit de editor gebruiken.

#### Scenario: Losse distributie
- **WHEN** een gebruiker het wheel met de opgegeven afhankelijkheden in een schone omgeving zonder ontwikkelmap, Node of VS Code installeert
- **THEN** werken de gedocumenteerde CLI-opdrachten zonder editorproces of extensiebestanden

#### Scenario: Overzicht van mogelijkheden
- **WHEN** de gebruiker de CLI-hulp raadpleegt
- **THEN** vindt die de beschikbare opdrachten voor importcontrole en herstel, bronvoorstellen, conversie, catalogus, status, referenties en afhankelijkheidsdiagrammen met concrete gebruiksvoorbeelden

#### Scenario: Gelijke resultaten
- **WHEN** CLI en editor dezelfde opgeslagen demo, versie, diagnoses, configuratie en keuzes gebruiken
- **THEN** komen bronnen, voorstellen, onzekerheden, geconverteerde inhoud en geëxporteerde diagrammen overeen
- **AND** de editor behoudt eigen bufferbeheer, interactie en Undo

#### Scenario: Ontbrekende diagnostiek
- **WHEN** een actie invoer van RobotCode nodig heeft die in de terminal niet veilig beschikbaar is
- **THEN** meldt de CLI de concrete beperking zonder betrokken bestanden te wijzigen of volledige dekking te claimen

#### Scenario: Gerichte terminalopdracht
- **WHEN** een gebruiker `robotclaude graph . --dependencies tests/Checkout.robot --level keywords --depth 2 --format mmd` uitvoert
- **THEN** krijgt die zelfstandige Mermaid op stdout voor dezelfde selectie als de editor zonder bestand te schrijven
- **AND** blijven Markdown, JSON, meerdere voorwaartse startpunten, projectrelatieve mappen en gebruiksmarkeringen beschikbaar

#### Scenario: Ongeldige aanvraag
- **WHEN** de gebruiker --impact, een onbekend niveau, een ongeldige diepte of een startpad buiten het project opgeeft
- **THEN** stopt de CLI met een gebruiksfout zonder diagram en weigert ook het lokale protocol de overeenkomstige ongeldige aanvraag
