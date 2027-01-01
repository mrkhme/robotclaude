## ADDED Requirements

### Requirement: Zelfstandig Python-product

RobotClaude MUST alle zelfstandige functionaliteit eerst via het Python-pakket en de publieke CLI leveren en dezelfde implementatie vanuit de editor gebruiken.

#### Scenario: Losse distributie
- **WHEN** een gebruiker het wheel met de opgegeven afhankelijkheden in een schone omgeving zonder ontwikkelmap, Node of VS Code installeert
- **THEN** werken de gedocumenteerde CLI-opdrachten zonder editorproces of extensiebestanden

#### Scenario: Overzicht van mogelijkheden
- **WHEN** de gebruiker de CLI-hulp raadpleegt
- **THEN** vindt die de beschikbare opdrachten voor importcontrole en herstel, bronvoorstellen, conversie, catalogus, status, referenties, impact en projectdiagrammen met concrete gebruiksvoorbeelden

#### Scenario: Gelijke resultaten
- **WHEN** CLI en editor dezelfde opgeslagen demo, versie, diagnoses, configuratie en keuzes gebruiken
- **THEN** komen bronnen, voorstellen, onzekerheden, geconverteerde inhoud en geëxporteerde diagrammen overeen
- **AND** de editor behoudt eigen bufferbeheer, interactie en Undo

#### Scenario: Ontbrekende diagnostiek
- **WHEN** een actie invoer van RobotCode nodig heeft die in de terminal niet veilig beschikbaar is
- **THEN** meldt de CLI de concrete beperking zonder betrokken bestanden te wijzigen of volledige dekking te claimen

### Requirement: Expliciet herstel via de terminal

RobotClaude MUST voorstellen kunnen tonen zonder te schrijven en mag alleen wijzigen op expliciet verzoek voor de opgegeven bestanden.

#### Scenario: Bestaande opdrachten
- **WHEN** de gebruiker check imports of convert met bestaande argumenten aanroept
- **THEN** blijven uitvoer, exitcodes en ongewijzigde bronbestanden behouden

#### Scenario: Voorstel en toepassing
- **WHEN** de gebruiker fix imports zonder schrijfoptie of met --dry-run uitvoert
- **THEN** toont de CLI de voorgestelde wijzigingen en blijven de bestanden intact
- **WHEN** de gebruiker hetzelfde voorstel met --apply op ongewijzigde invoer laat uitvoeren
- **THEN** worden uitsluitend veilige, eenduidige of expliciet gekozen wijzigingen toegepast met behoud van opmaak en regeleinden

#### Scenario: Onveilige toepassing
- **WHEN** bronnen veranderen, een keuze ontbreekt, een doel buiten de projectgrens valt of schrijven mislukt
- **THEN** blijft het betrokken bestand intact en vermeldt de CLI de reden en de uitkomst per bestand

### Requirement: Direct bruikbare terminal

Elke nieuwe geïsoleerde testomgeving MUST de bijbehorende CLI in de geïntegreerde terminal aanbieden zonder handmatige activatie.

#### Scenario: Start en herstart
- **WHEN** de tester via Start.cmd de demo opent en na afsluiten opnieuw opent
- **THEN** verwijst robotclaude in beide nieuwe terminals naar de meegeleverde versie en werkt robotclaude check imports . op de demo zonder pad of installatie
- **AND** blijven globale PATH, persoonlijk profiel, projectomgeving en oudere testversies intact

#### Scenario: Hulp zonder argumenten
- **WHEN** de gebruiker robotclaude zonder argumenten of met --help uitvoert
- **THEN** verschijnen dezelfde hulp en voorbeelden met exitcode 0 en lege foutuitvoer
- **AND** een onbekend commando blijft een fout met een niet-nul exitcode
