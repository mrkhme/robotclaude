# Robot en Markdown wisselen

## Purpose

Testers kunnen één uitvoerbare suite wisselen tussen Robot en Markdown zonder technische code of aanvullende uitleg te verliezen.

## ADDED Requirements

### Requirement: Gelijke conversie in terminal en editor
RobotClaude MUST met dezelfde bron, richting en opties in de CLI en de extensie hetzelfde conversieresultaat geven.

#### Scenario: Geldige suite
- **WHEN** de gebruiker dezelfde suite in beide interfaces laat converteren
- **THEN** de uitvoerbytes van de CLI zijn gelijk aan de voorgestelde doelinhoud van de editor en beide laten de bron vóór bevestiging intact

#### Scenario: Onbeschikbare kern
- **WHEN** de workspace niet vertrouwd is, de runtime ontbreekt of het antwoord niet meer actueel is
- **THEN** er volgt geen toepasbare diff of wijziging en de editor meldt de oorzaak

#### Scenario: Onveilige suite
- **WHEN** een Robot-blok in Markdown geen afsluiting heeft
- **THEN** beide interfaces weigeren de conversie om dezelfde reden en laten de bron intact. De CLI geeft exitcode 2 met uitleg op stderr en lege stdout

### Requirement: Eén opdracht voor beide richtingen
RobotClaude MUST via het opdrachtenpalet, het submenu RobotClaude en een door de gebruiker instelbare sneltoets dezelfde lokale conversie aanbieden.

#### Scenario: Richting bepalen
- **WHEN** de tester Toggle Robot / Markdown start voor een opgeslagen lokale suite
- **THEN** de alleen-lezen diff toont inhoud en pad vóór en na conversie tussen `login.robot` en `login.robot.md` in dezelfde map

#### Scenario: Buiten bereik
- **WHEN** een gewone `.md`, resource, map of niet-opgeslagen versie actief is
- **THEN** er volgt geen conversie en bij onopgeslagen wijzigingen vraagt de opdracht eerst zelf op te slaan

### Requirement: Bevestigde vervanging
RobotClaude MUST alleen een actuele, bevestigde diff toepassen en herstel van bestandsnaam en inhoud mogelijk maken.

#### Scenario: Bevestigen en ongedaan maken
- **WHEN** de tester de actuele diff bevestigt
- **THEN** alleen de getoonde doelsuite blijft geopend en op schijf in plaats van de bron
- **AND** één Undo herstelt het oorspronkelijke pad en de oorspronkelijke inhoud

#### Scenario: Afbreken of conflict
- **WHEN** de tester annuleert, de diff sluit, de bron of opties veranderen of het doel al bestaat of intussen verschijnt
- **THEN** de opdracht schrijft niets en meldt bij een conflict de reden

#### Scenario: Schrijffout
- **WHEN** hernoemen of schrijven mislukt
- **THEN** de oorspronkelijke suite blijft beschikbaar en de gebruiker krijgt uitleg over herstel zonder overschrijven van ander werk

### Requirement: Exact herstel vanuit beide formaten
RobotClaude MUST bij heen en terug wisselen zonder tussenliggende bewerkingen het oorspronkelijke bestand byte voor byte herstellen zonder externe geschiedenis.

#### Scenario: Vanuit Robot
- **WHEN** een collega de gegenereerde Markdown terugzet naar Robot
- **THEN** commentaar, witruimte, Unicode, eventuele UTF-8 BOM, LF of CRLF en een eventueel ontbrekende laatste newline zijn identiek

#### Scenario: Vanuit bestaande Markdown
- **WHEN** een suite met meerdere Robot-blokken, tabellen, afbeeldingen, links, HTML-commentaar en een Python-blok via Robot terugkeert naar Markdown
- **THEN** de oorspronkelijke tekst, blokgrenzen en volgorde keren exact terug, ook met andere lokale instellingen

### Requirement: Onafhankelijke uitleg en code
RobotClaude MUST tekst buiten Robot-blokken als niet-uitvoerbare informatie bewaren en `[Documentation]` uitsluitend als Robot-code behandelen.

#### Scenario: De business redigeert tekst
- **WHEN** iemand een gegenereerde kop wijzigt en uitleg toevoegt
- **THEN** de gewijzigde tekst blijft via herkenbaar Robot-commentaar behouden bij opnieuw wisselen zonder dubbele koppen of wijzigingen van namen en documentatie

#### Scenario: De tester redigeert code
- **WHEN** de tester `[Documentation]` of een teststap in een Robot-blok wijzigt
- **THEN** de gewijzigde code verschijnt eenmaal in de Robot-suite en handgeschreven uitleg blijft intact

### Requirement: Afzonderlijke presentatieopties
RobotClaude MUST voor nieuwe Markdown elke optie afzonderlijk per gebruiker en workspacefolder laten instellen zonder profielen of gegenereerde stappenlijsten.

#### Scenario: Gedeelde presentatie
- **WHEN** `hideSettings` in de projectconfiguratie aan staat en in de editor expliciet uit staat
- **THEN** alleen de editor toont Settings en verklaart de afwijking. Zonder die overschrijving geven beide interfaces dezelfde bytes

#### Scenario: Alleen de gewenste onderdelen
- **WHEN** de tester titel, sectiekoppen, testcasekoppen, keywordkoppen of inhoudsopgave afzonderlijk in- of uitschakelt
- **THEN** alleen de gekozen onderdelen worden gegenereerd en zichtbare teststappen blijven Robot-codeblokken

#### Scenario: Technische details verbergen
- **WHEN** de tester Settings, Variables, Keywords, Tags, Setup en Teardown, technische sectieregels of Documentation afzonderlijk verbergt
- **THEN** de gekozen code blijft in de bron uitvoerbaar binnen HTML-commentaar en ontbreekt in de Markdown-preview. Alleen bij een volledig verborgen sectie vervallen ook de gegenereerde koppen van die sectie
- **AND** handgeschreven uitleg blijft zichtbaar en Documentation wordt nooit naar gewone tekst gekopieerd

### Requirement: Controle op verlies
RobotClaude MUST onveilige conversies vóór toepassing blokkeren met een concrete reden en waar mogelijk de locatie.

#### Scenario: Gelijkwaardige uitvoering
- **WHEN** een ondersteunde suite met verborgen Settings en vervolgregels wordt omgezet
- **THEN** Robot Framework leest dezelfde imports, testnamen, tags, documentatie, instellingen en stappen in dezelfde volgorde

#### Scenario: Onzekere reconstructie
- **WHEN** een Robot-blok niet sluit, herstelmarkeringen beschadigd zijn, een te verbergen regel `-->` bevat of de terugcontrole afwijkt
- **THEN** er is geen toepasbare diff en de bron blijft intact
