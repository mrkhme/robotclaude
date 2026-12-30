# Design

## Context

De repository heeft een roadmap, OpenSpec-plannen en agentinstructies. Bij aanvang van 00 is er geen werkende extensie. Nieuwe chats hebben een vaste ingang nodig en gebruikers moeten direct zien wat ze al kunnen uitvoeren.

## Goals / Non-Goals

Gebruik leesbare Markdown in Git met relatieve koppelingen. Laat een aparte website en generator achterwege. Maak alleen pagina’s met bruikbare inhoud. Introduceer geen eis dat de build van 01 al bestaat om 00 te kunnen afronden.

## Decisions

| Eigenaar | Bestanden en inhoud |
| --- | --- |
| 00 | README.md als wegwijzer, CHANGELOG.md met Unreleased, docs/user/getting-started.md voor productstatus en docs/developer/getting-started.md voor clone, bestaande CLI en planning |
| 00 | docs/developer/openspec-workflow.md beschrijft kiezen, uitvoeren, controleren, archiveren en overdracht. docs/decisions/README.md geeft het ADR-formaat |
| 01 | docs/user/installation.md en docs/developer/{development-environment,testing,debugging,ai-skills,releasing}.md voor lokale installatie, tests en VSIX |
| 02 | docs/user/troubleshooting.md, docs/developer/robotcode-integration.md en docs/research/robotcode-compatibility.md |
| 03 | docs/user/configuration.md en docs/developer/architecture.md voor brongegevens, index en beperkingen |
| 04 | docs/user/auto-import.md en de herstelroute in architectuur en tests |
| 05 | docs/user/autocomplete.md, docs/user/faq.md en de gecombineerde editorproef en releaseprocedure |
| 06 | Na afzonderlijk besluit docs/user/ai.md en docs/developer/ai-integration.md. Beschrijf bij een stopbesluit alleen de onderzoeksuitkomst |

Gebruik voor gebruikersvoorbeelden de volgorde vereisten, beginsituatie, handeling, verwacht resultaat, herstel. Geef voor ontwikkelaars het pad van de fixture, de opdracht, de verwachte uitkomst en foutdiagnose. Houd de README kort door naar de gidsen te verwijzen.

Nummer besluiten als ADR-001-onderwerp.md. Noteer status, datum, vraag, overwogen opties, keuze, gevolgen en bewijs. Bewaar metingen met versies en reproductiestappen onder docs/research. Leg een gewijzigd besluit als opvolger vast zodat de eerdere afweging leesbaar blijft.

## Risks / Trade-offs

- Verouderde voorbeelden → voer de voorbeelden uit bij de wijziging die het gedrag introduceert.
- Dode verwijzingen → controleer relatieve paden, hoofdletters en ankers ook na archivering. Verwijs voor toekomstige documenten pas na aanmaak.
- Dubbele uitleg → houd één bron per onderwerp en verwijs daarnaar vanuit README en de startpagina’s.

## Migration Plan

Maak eerst de twee routes en de afspraken uit 00. Laat 01–06 alleen de eigen inhoud toevoegen. Controleer na verplaatsing alle inkomende links en herstel bij fouten de laatst werkende verwijzingen.
