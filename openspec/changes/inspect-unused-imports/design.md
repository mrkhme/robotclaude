# Ontwerp

## Context
De MVP kent definities en uitgaande imports. De lokale proef met Robot Framework 7.5.1 toont dat ook een bovenliggende suite afhankelijk kan zijn van een verder ongebruikte import.

## Doelen en grenzen
Analyseer statische Engelstalige suites en resources en vooraf beschreven libraries. Behoud de bestaande importproviders. Geen uitvoering van projectcode, automatische correctie of uitsluitmarkeringen.

## Besluiten
- Maak robotclaude.unusedImports.enabled per map standaard uit. Wis bij uitschakelen alle eigen bevindingen voor de map en verwerp oude acties.
- Lees lokale suites, resources en Libdoc met editorbuffers vóór schijfinhoud. Onderzoek per import ook bovenliggende suites en hun andere afhankelijkheden. Alleen lokale verwijzingen tellen zou indirect gebruik missen.
- Vergelijk genormaliseerde namen conservatief. Bij variabelen uit resources, dynamiek, onbekende bronnen, cycli of onvolledige dekking geen verwijdering. Toon een eigen diagnose en een overzicht met bestand en regel.
- Toon de exacte te verwijderen regel en beperkingen met annuleren als standaard. Vergelijk na bevestiging de actuele invoer opnieuw, inclusief afhankelijke bestanden. Eén editorbewerking bewaart Undo.

## Risico’s
Een brede vergelijking kan overbodige imports laten staan. Initialisatie en externe gebruikers blijven onbekend. Benoem beide vóór bevestiging. Beperk herlezingen door wijzigingen te bundelen.

## Terugval
Schakel de instelling uit. De afzonderlijke MVP blijft behouden.
