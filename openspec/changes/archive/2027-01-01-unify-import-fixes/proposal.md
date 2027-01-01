# Eén opdracht voor importherstel

## Why

Na een verplaatsing kan Fix All nu stoppen na één padcorrectie. Wie ook ontbrekende imports wil toevoegen en overbodige regels wil verwijderen, moet verschillende acties uitvoeren en kan moeilijk zien welke bron de meeste ontbrekende namen verklaart.

## What Changes

- Markeer ongebruikte imports standaard. Automatisch verwijderen blijft standaard op `off`.
- Behoud **Fix All Missing Imports** inclusief bestaand padherstel. Verwerk passende nieuwe imports meteen mee.
- **Fix All Broken Imports** herstelt kapotte importregels en verwijdert aantoonbaar verdwenen statische resources zonder vervanging, ook als keywords onbekend blijven. Verwijder een ontbrekende library alleen bij bewezen afwezigheid van gebruik.
- **Fix All Unused Imports** verwijdert aantoonbaar ongebruikte imports uit het actieve bestand.
- **Fix All Imports** combineert herstel, aanvullen en opruimen in één bewerking met één Undo.
- Toon bij de bestaande bronkeuze de dekking per kandidaat en leg conflicten uit. Behoud de losse Quick Fixes. Sla dynamische paden stil over. Geen nieuwe instelling of algemene analyse van dubbele keywords.

## Capabilities

### New Capabilities

Geen.

### Modified Capabilities

- `keyword-imports` breidt de bronkeuze en het gezamenlijke herstel uit met vier gerichte opdrachten.
- `import-usage-review` specificeert welke regels gezamenlijk mogen verdwijnen.

## Impact

Voorgangers zijn de [gedeelde kern](../../../../docs/research/shared-core.md), [importacties](../../../../docs/research/import-actions.md) en [pakketproef 0.17.1](../../../../docs/research/auto-remove.md#pakketproef-0171). De [vergelijking met RobotCode 2.9.0](../../../../docs/research/robotcode-overlap.md) toont diagnoses en Create Keyword in de editor. De optionele CLI met analyze en lint vindt onder meer ongebruikte definities. De onderzochte routes bieden geen gezamenlijke correctie van deze importregels. Hergebruik de diagnoses en controleer de afbakening opnieuw vóór implementatie.

Start pas na de pakketproef van [make-python-primary](../2027-01-01-make-python-primary/proposal.md). Lever de vier varianten eerst via de CLI. VS Code verzorgt opdrachten, keuzes en Undo. De importcontrole blijft alleen-lezen. Werk de gebruikersproef en de ontwikkelaarsuitleg over Fix All en padherstel bij.
