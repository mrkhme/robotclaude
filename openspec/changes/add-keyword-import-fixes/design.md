# Design

## Context

02 levert actuele foutsignalen en 03 levert onderbouwde kandidaten. Dezelfde invoeglogica moet ook de suggestieroute in 05 bedienen.

## Goals / Non-Goals

Scheid een pure berekening van tekstwijzigingen van de Quick Fix-provider. Beperk de wijziging tot één document. De gebruiker blijft verantwoordelijk voor opslaan.

## Decisions

### Selectie en validatie

Registreer een CodeActionProvider voor de bevestigde taal-ID en lokale .robot en .resource. Combineer context.diagnostics met de actuele melding. Herleid de range naar één statische keywordcel in een ondersteunde sectie. Sluit declaraties, argumenten, instellingen, commentaar, templates, geneste aanroepen en dynamische namen uit. Vraag een exacte zoekopdracht. Toon per kandidaat bijvoorbeeld Import Resource · ../resources/auth.resource of Import Library · Collections. Geen voorkeur bij ambiguïteit.

Geef de actie een verwijzing naar document-URI, versie, cel, kandidaat-ID en catalogusgeneratie. Controleer alles opnieuw bij uitvoering, inclusief actuele diagnose, schrijfbaarheid en bereikbaarheid. Bij wijziging geen automatische omleiding naar een andere kandidaat. Heropen zo nodig de lijst. Een mislukte edit mag geen tweede poging op een andere positie veroorzaken.

### Invoegregels voor beide routes

1. Bereken een voorwaarts geschreven relatief pad vanaf de map van het doel. Controleer dat terugresolutie precies de oorspronkelijke bron geeft. Wijs onveilig representeerbare namen af, bijvoorbeeld een pad met een celscheiding of variabelesyntax.
2. Herken één Engelstalige Settings-sectie. Voeg na de laatste volledige import inclusief vervolgtekst toe, anders na de sectiekop. Behoud bestaande scheiding bij een gewone spatie-indeling, anders vier spaties. Sorteer bestaande regels niet.
3. Ontbreekt Settings, behoud BOM, lege regels en kopcommentaar. Maak vóór de eerste ondersteunde sectie een Settings-blok met één lege scheidingsregel. Gebruik de regeleinden van het document en behoud de toestand van de laatste newline.
4. Weiger een dubbele sectie of een onbetrouwbare grens. Lever een invoegpositie en tekst zonder bijwerking. Voer via één editorbewerking uit en controleer het resultaat. De Quick Fix verandert de aanroep niet.

### Voorbeeld van het beoogde verschil

```diff
 *** Settings ***
 Library    Browser
+Resource    ../resources/auth.resource

 *** Test Cases ***
```

Controleer achteraf in de testhost de diagnose van precies de betrokken aanroep, ook als de invoeging de regelnummers heeft verschoven. Bij een blijvende fout geen herhaalcyclus of automatische rollback van gebruikerswerk.

## Risks / Trade-offs

Stale diagnose → controle bij uitvoering. Extra regels kunnen semantiek veranderen → volledige tekstvergelijking en Robot-dry-run. Gelijktijdige bewerking → breek af bij versieverschil.

## Migration Plan

Activeer pas na de proef uit 02. Bij regressie de provider afmelden. Bestaande imports blijven normale Robot Framework-tekst.
