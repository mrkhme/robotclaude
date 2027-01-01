# shared-analysis Specification

## Purpose

Gebruikers krijgen in de editor en via de terminal dezelfde aanvullende importanalyse zonder hun projectomgeving te wijzigen.

## Requirements

### Requirement: Aanvullend gedrag
RobotClaude MUST per ondersteunde versie bestaande RobotCode-functies aan RobotCode overlaten en aanvullende analyseregels in één gedeelde kern onderhouden.

#### Scenario: RobotCode biedt de functie
- **WHEN** RobotCode hetzelfde gedrag in de betreffende interface biedt, ook via een optioneel onderdeel
- **THEN** RobotClaude gebruikt de publieke integratie of verwijst ernaar zonder tweede implementatie of dubbele melding

#### Scenario: Bewezen aanvulling
- **WHEN** de editor en CLI dezelfde opgeslagen bronnen, catalogus, opties en kernversie gebruiken
- **THEN** bronlocaties, bevindingen en redenen voor onzekerheid komen overeen

### Requirement: Instellingen per project
RobotClaude MUST dezelfde projectinstellingen per hoofdmap lezen en bestaande expliciete editorinstellingen behouden.

#### Scenario: Bestaande catalogus
- **WHEN** de gebruiker al libraries in VS Code heeft ingesteld en geen gedeelde configuratie heeft
- **THEN** dezelfde geldige bronnen blijven beschikbaar zonder automatische wijziging van instellingen of projectbestanden

#### Scenario: Afwijkende instellingen
- **WHEN** de editor een gedeelde optie expliciet overschrijft
- **THEN** de editor meldt de effectieve bron van die optie en de CLI gebruikt de projectwaarde

### Requirement: Geïsoleerde uitvoering
De extensie MUST de bijbehorende kern in een eigen versiegebonden omgeving buiten de projectmap gebruiken zonder globale of projectinstallaties te wijzigen.

#### Scenario: Eerste gebruik
- **WHEN** de gebruiker de lokale inrichting bevestigt
- **THEN** alleen de gecontroleerde bijpassende versie wordt geactiveerd en analyse werkt daarna offline zonder ontwikkelmap

#### Scenario: Ontbrekende of beschadigde omgeving
- **WHEN** toestemming ontbreekt, installatie mislukt of de runtimeversie niet past
- **THEN** status blijft beschikbaar met reden en herstelactie, onveilige acties vervallen en RobotCode blijft zelfstandig bruikbaar

#### Scenario: Onvertrouwd project
- **WHEN** de workspace niet vertrouwd is
- **THEN** de extensie start geen kernproces of installatie en legt de beperking uit

### Requirement: Actuele editorresultaten
De extensie MUST de bestaande editoracties behouden en uitsluitend actuele analyse voor de juiste workspacefolder toepassen.

#### Scenario: Niet opgeslagen
- **WHEN** een resource in de editor wordt gewijzigd zonder opslaan
- **THEN** de editor gebruikt de buffer en de CLI blijft de opgeslagen versie zien. Na opslaan en verwerken komen de resultaten overeen

#### Scenario: Verouderde of mislukte aanvraag
- **WHEN** de invoer tijdens analyse wijzigt, een aanvraag vervalt of het proces uitvalt
- **THEN** de editor verwerpt het oude resultaat zonder gedeeltelijke wijziging en kan opnieuw analyseren

#### Scenario: Bestaande bewerkingen
- **WHEN** de gebruiker Quick Fix, aanvullen, Fix All of een toegestane verwijderactie kiest
- **THEN** de toepasselijke bronkeuze, preview, annulering en één Undo blijven werken en geen proces schrijft zelfstandig naar de suite

### Requirement: Herhaalbare oplevering
Elke functionele oplevering MUST de geteste combinatie van VSIX, kern en RobotCode in een blijvend beschikbare geïsoleerde demo bewaren.

#### Scenario: Heropenen na afsluiten
- **WHEN** de gebruiker `Start.cmd` opnieuw opent en de gedocumenteerde CLI-controle uitvoert
- **THEN** beide interfaces werken op dezelfde demo zonder herbouw, persoonlijke profielwijziging of aantasting van eerdere testversies

#### Scenario: Mislukte upgrade
- **WHEN** de nieuwe combinatie de controle niet doorstaat
- **THEN** de laatst werkende combinatie blijft startbaar en de nieuwe versie wordt niet als geslaagd aangeboden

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
