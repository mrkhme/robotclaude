# Directe importacties en herkenbare bronnen

## Why

De zes meldingen na 0.14.0 betreffen overbodige bevestigingen, onduidelijke uitzonderingen, een onterechte melding na verplaatsen van session.resource en externe keywords die alleen via een apart menu te vinden zijn.

## What Changes

- Verwijder direct na Quick Fix en pas Fix All toe na eventuele bronkeuze. Behoud aparte Undo voor automatisch opruimen.
- Beoordeel de actuele markering per regel en onderscheid bewezen gebruik van onzekerheid in de keten.
- Toon offline referenties in de catalogus en tijdens typen. Alleen een expliciete suggestiekeuze mag een ontbrekende library invoegen. Laat de losse Collections-catalogus weg uit de demo.

## Capabilities

### New Capabilities

### Modified Capabilities

- `import-usage-review` voor meldingen, uitzonderingen en verwijderen.
- `keyword-imports` voor directe gezamenlijke wijzigingen.
- `keyword-completion` voor aanvullen met importstatus.
- `external-keyword-discovery` voor referenties zonder apart zoekmenu.

## Impact

Bouwt voort op de [importreeks](../../../../roadmap.md#importreeks-na-090) en de gedeelde kern. [RobotCode 2.9.0](../../../../docs/research/robotcode-overlap.md) verzorgt zichtbare namen en diagnoses. Editor, CLI, analyze en Robocop bieden geen gezamenlijke importactie, verwijdering per ongebruikte import of offline aanvulling voor afwezige pakketten. Werk handleidingen, architectuurbesluiten, testinstructies en proefpakket bij. Geen installatie in het project, netwerkverkeer of AI.
