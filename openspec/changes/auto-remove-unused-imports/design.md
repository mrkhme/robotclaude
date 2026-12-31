# Ontwerp

## Context

[Voorstel](proposal.md) · De huidige `review` in `robotclaude/usage.py` geeft bevindingen en redenen terug. Een ontbrekende bevinding kan ook een ontbrekende analyse betekenen. `src/review.ts` controleert bij handmatig verwijderen de actuele bron en toont een preview.

## Goals / Non-Goals

Houd gebruiksanalyse in Python en het bewerkingsmoment in VS Code. Beperk schrijven tot het betrokken bewerkbare Robot-document in een vertrouwde lokale map. Geen opschoning van andere buffers, projectcode, geladen libraries of nieuwe commentaartaal.

## Decisions

1. Herken in `inspect` de exacte instructie na trimmen van de vorige fysieke regel. Bewaar de uitzondering op de import en filter pas bij het maken van bevindingen. Vroeg overslaan zou de graaf en indirect gebruik veranderen. Deel dit via Project.check en Project.request. Behoud fouten en informatie over onvolledige dekking.
2. Geef via Project.request voor direct verwijderen ook positief vastgesteld gebruik terug. Vergelijk de laatste volledige toestand vóór een reeks tekstwijzigingen met de actuele toestand na een korte typestop. Koppel dezelfde unieke import op bron en regeltekst binnen het document, onafhankelijk van verschoven regelnummers. Vereis dat een relevante aanroep in dit document verdween. Een lijstverschil tussen waarschuwingen kan ook door herstel van een analysefout ontstaan. Verwerp de vergelijking bij ambiguïteit, gewijzigde afhankelijkheden of instellingen.
3. Gebruik bij opslaan de actuele kandidaten van het opgeslagen document, inclusief eerder ongebruikte imports. Registreer bij `onWillSaveTextDocument` synchroon `waitUntil` voor de passende reden (Manual of AfterDelay/FocusOut). Lever bij tijdgebrek geen edits. Een tweede opslag achteraf kan een lus veroorzaken.
4. Controleer vóór toepassing documentversie, importtekst, map, configuratie, catalogus en afhankelijkheden opnieuw. Gebruik één groep niet-overlappende regelbewerkingen. Behoud regeleinden en alle overige tekst. Negeer eigen wijzigingen en Undo/Redo als aanleiding. Bescherm via Undo herstelde imports ook tegen aansluitende Auto Save tot de volgende inhoudelijke gebruikerswijziging.
5. Houd de bestaande expliciete actie met preview beschikbaar voor overige kandidaten. De keuzelijst in package.json legt het risico van verwijderen zonder bevestiging uit.

## Risks / Trade-offs

- Initialisatie en externe gebruikers kunnen onzichtbaar blijven. Standaard staat automatisch verwijderen uit. Documenteer de uitzondering met een library die alleen voor initialisatie nodig is.
- Tijdelijk onvolledige tekst kan op ongebruik lijken. Bundel wijzigingen, verwerp onvolledige analyse en test onderbroken invoer en snel herstel. Meet de wachttijd in de geïsoleerde host.
- Een trage analyse kan het opslagmoment missen. Laat de tekst dan intact en wacht op een volgende passende gebeurtenis.

## Migration Plan

Geen automatische omzetting van bestaande instellingen. Met `off` vervallen geplande verwijderingen en blijft handmatige controle mogelijk. De commentaarregel blijft geldig Robot-commentaar in oudere versies.
