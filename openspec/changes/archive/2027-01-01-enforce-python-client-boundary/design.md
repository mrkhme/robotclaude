# Eén herstelvoorstel uit twee invoerroutes

## Context

In 0.18.0 registreert [pyproject.toml](../../../../python/pyproject.toml) de opdracht `robotclaude`. [fix_cli.py](../../../../python/src/robotclaude/fix_cli.py) leest meldingen en past voorstellen toe. [fixAll.ts](../../../../vscode/src/fixAll.ts) bewaakt document en selectie. De afzonderlijke herstelroutes veranderen in stap 12. Controleer de uitkomst daarvan voordat je iets verplaatst.

## Goals / Non-Goals

Maak de zelfstandige installatie en de grens tussen Python en client controleerbaar bij elke oplevering. Behoud de bestaande opdrachten, JSON-uitvoer en instellingen. Geen nieuwe importregels, publieke Python-API, wijziging van ondersteunde versies of automatische installatie in gebruikersprojecten.

## Decisions

1. **Twee omgevingen.** Test op Windows x64 met Python 3.13.17 en Robot Framework 7.5.1. Installeer het wheel via de eigen Python van een tijdelijke project-venv. Controleer na activatie met `Get-Command robotclaude` waar de opdracht staat. Laat Node, checkout, VSIX, RobotCode en ontwikkelvariabelen buiten de CLI-proef. Gebruik standaard metadata van deze venv. Een expliciete `--interpreter` selecteert alleen metadata. De extensie behoudt haar eigen versiegebonden runtime en één proces per vertrouwde map. Zo verandert een lokale CLI-update de editor niet.
2. **Eén berekening.** Houd `Project.check` alleen-lezen. Geef via `Project.request` doel, variant, bronnen, instellingen, meldingsbereiken en keuzes door aan dezelfde Python-functies. De CLI leest schijf en opties, de client levert publieke meldingen en actuele buffers. Laat Python kandidaten, dekking, conflicten, onzekerheid en uiteindelijke bewerking bepalen. De client toont het resultaat, vraagt keuzes en stuurt die terug. Vergelijk inhoud en posities bij gelijke invoer. Proces-ID, bufferversie en projectspecifieke stempels zijn geen vergelijkbare uitvoer.
3. **Herkomst en geldigheid.** Behoud het [diagnosebestand](../../../../docs/user/cli.md) met `stamp` en `files`. De aanroeper bewaakt de herkomst bij verzameling. De stempel detecteert latere wijzigingen. Selecteer in de adapter bron `robotcode` en code `KeywordNotFound` of `ResourceNotFound`. Python koppelt het nulgebaseerde UTF-16-bereik met exclusief einde aan de actuele cel. Een ontbrekend bestand in aangeleverde JSON is een fout. Een expliciete lege lijst levert geen bewijs voor ontbrekende aanroepen of ongebruik. Zonder diagnosebestand blijven de bestaande zelfstandige routes beschikbaar. Geef bij ontbrekende noodzakelijke invoer de beperking per bestand via het bestaande resultaat terug.
4. **Toepassing.** Laat de CLI alleen met `--apply` na herberekening schrijven. De server levert uitsluitend het voorstel. Vergelijk vóór één editorbewerking opnieuw stempel, bronnen, keuzes, diagnoses, bewerking, documentversie, actieve editor en rechten. Bij afwijking vervalt het hele voorstel voor dat doel. Laat de gebruiker opnieuw starten. Een uitgevallen proces geeft geen aanleiding voor eigen analyse in TypeScript.

## Risks / Trade-offs

- De [RobotCode CLI](../../../../docs/research/robotcode-interfaces.md) zag wijzigingen op schijf en kostte in drie proeven 677–1835 ms per proces. Direct gebruik van CodeAnalyzer gaf tijdelijk verouderde gegevens. Beide kunnen projectcode laden. Gebruik geen van beide als terugval. Een tweede taalserver zou ook bestaande functies dupliceren.
- Ook een publieke diagnose kan achterlopen. Test een resourcebuffer die de gemelde aanroep inmiddels oplost. Een vaste vertraging of ongewijzigd aantal meldingen is onvoldoende.
- De afhankelijkheid van Robot Framework is exact vastgelegd. Documenteer de geteste combinatie en gebruik een wegwerpkopie voor installatieproeven. Een bestaande afwijkende gebruikersomgeving blijft ongemoeid.

## Migration Plan

Leg vóór wijziging de resultaten van stap 12 vast. Voeg eerst ontbrekende Python- en CLI-tests toe. Hergebruik bestaande protocolvelden waar mogelijk. Werk de bijpassende client pas na de zelfstandige proef bij. Houd het vorige geïsoleerde pakket beschikbaar voor terugkeer. Er is geen migratie van projectbestanden nodig.
