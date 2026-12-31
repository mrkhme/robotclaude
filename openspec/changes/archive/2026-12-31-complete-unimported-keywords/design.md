# Design

## Context

De suggestielijst kan al open zijn voordat RobotCode een diagnose stuurt. RobotClaude moet dus de cursorpositie en de lokale index gebruiken.

## Goals / Non-Goals

Bied aanvullende suggesties zonder RobotCode te vervangen. Bewaak dat acceptatie geen losstaand keyword of losse import achterlaat.

## Decisions

### Positiebepaling

Gebruik de sectie en de tekst tot en met de cursor. Herken een ingesprongen aanroep in Test Cases, Tasks of Keywords, eventueel na één resultaattoekenning met gelijkteken. Een enkele spatie hoort bij de keywordnaam. Twee of meer spaties begrenzen cellen. Vervang de keywordcel zonder inspringing, toekenning of argumenten te raken. Beperk de MVP tot de cursor aan het eind van de ingevoerde prefix. Weiger besturingsregels, commentaar, pipe-syntax, templates, dynamische namen en lege prefixen.

### Suggesties

Gebruik registerCompletionItemProvider met dezelfde documentselectie als 04. Test zowel automatisch tonen als Ctrl+Space met de echte editorinstellingen. Vraag de prefixindex uit 03. Filter zichtbare of onveilige kandidaten en etiketteer bron en soort in de lijst, ook bij gelijke labels. Gebruik gewone tekst, geen uitvoerbare snippets. Forceer geen voorselectie of acceptatie via interpunctie. Respecteer cancellation en documentversie. Hergebruik de lokale index zolang die ongewijzigd is.

### Eén handeling

Laat de planner uit 04 alleen de Settings-invoeging berekenen. Stel de hoofdvervanging en één niet-overlappende additionalTextEdit samen op dezelfde versie. Gebruik geen tweede opdracht achteraf. Controleer of de host bij gewijzigde invoer de lijst daadwerkelijk ververst of afbreekt. Resolutie van een suggestie is geen gegarandeerde laatste controle. Test expliciet de periode tussen weergave en acceptatie. Na verwerking van een bronwijziging sluit de lijst. Voor een resource die vlak vóór acceptatie is verwijderd maar waarvan het bestandsevent nog niet is verwerkt, accepteert de gebruiker het risico van een volledige bewerking met een ontbrekende import. Documenteer deze beperking en controleer dat één Undo de bewerking herstelt. Andere verouderde contexten of gedeeltelijke bewerkingen blijven een releaseblokkade.

### Releaseproef

Test beide brontypen met en zonder Settings. Leg voor iedere combinatie de beginsituatie, getoonde bron, resultaattekst, RobotCode-heranalyse en Undo vast. Test ook acceptatie naast een normale RobotCode-suggestie. Vergelijk warme zoektijd met en zonder provider in dezelfde fixture. Laat RobotCode-resultaten beschikbaar wanneer de catalogus bouwt.

## Risks / Trade-offs

Meerdere providers en caches → controleer gebruik in de echte lijst. Onvolledige prefix → geen imports vanuit alleen een tekstwijziging. Een traag resultaat → verwerp geannuleerde verzoeken. Een verwijderd resourcebestand vóór verwerking van het bestandsevent → mogelijk een ontbrekende import; de frequentie is niet gemeten en de gebruiker heeft dit beperkte risico geaccepteerd.

## Migration Plan

Lever onafhankelijk uitschakelbare completion. Behoud de afzonderlijke Quick Fix bij uitschakeling en leg de geteste editorinstellingen vast.
