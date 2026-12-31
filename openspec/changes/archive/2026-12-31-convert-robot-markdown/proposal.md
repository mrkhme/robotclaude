# Robot en Markdown omkeerbaar wisselen

## Why

Testers willen één uitvoerbare suite onderhouden en de business wil die suite met eigen toelichting lezen. Handmatig knippen en plakken kan uitleg verliezen of twee uitvoerbare kopieën achterlaten.

## What Changes

- **8a** Eén opdracht wisselt het actieve lokale bestand tussen `.robot` en `.robot.md`. Een diff toont de inhoud en de naamswijziging vóór bevestiging. Bij onzeker herstel stopt de conversie.
- **8b** De tester kiest per onderdeel welke koppen verschijnen en welke technische code in de Markdown-weergave verborgen blijft. Teststappen blijven Robot-code. Handgeschreven uitleg blijft onafhankelijk van `[Documentation]`.
- Beide richtingen bewaren opmaak en inhoud in het bestand zelf. Een collega kan de conversie zonder lokale geschiedenis terugdraaien.
- Mapconversie (8c) en editorhulp in Markdown (8d) volgen afzonderlijk op de [roadmap](../../../../roadmap.md#na-de-mvp).

## Capabilities

### New Capabilities

- `robot-markdown-conversion` regelt omkeerbaarheid, presentatie en veilige vervanging van één suite.

### Modified Capabilities

Geen. De bestaande importcontrole blijft `.robot.md` als onzeker behandelen.

## Impact

Dit voorstel vereist [item 12](../../../../roadmap.md#gedeelde-kern-en-testomgeving). Vergelijk eerst de beoogde conversie met de [RobotCode-proef](../../../../docs/research/plannen.md) en vul alleen ontbrekend gedrag aan. De kern leest de projectopties en berekent doelbytes. De voorgestelde CLI-opdracht `robotclaude convert <bestand>` schrijft die bytes alleen naar stdout. De extensie verzorgt expliciete editorvoorkeuren, bevestiging, herstel en de alleen-lezen diff uit [Fix All](../../../../docs/research/fix-all.md). Geen modelverkeer.

`docs/user/` legt wisselen, zichtbaarheid en herstel uit. `docs/developer/` beschrijft het bestandsformaat, fixtures en verificatie met Robot Framework en Markdown-preview.
