# Catalogus, status, aanvullingen en referenties

De vier CLI-opdrachten gebruiken dezelfde `Project.request`-methoden als het lokale proces. Ze lezen de opgeslagen invoer opnieuw bij elke aanroep. Een aparte terminalopdracht voor het legen van de editorcache is daarom overbodig.

## Proef zonder editor

Voer uit in de map van het [voorbeeld](../../examples/demo) met de geïnstalleerde CLI op PATH.

```powershell
robotclaude status
robotclaude catalog tests/demo.robot
robotclaude suggest tests/demo.robot 6 18
robotclaude references "Open Brow"
```

- `status` toont de configuratiebron, beperkingen van de omgeving en de projectstempel `stamp`. Alleen de editor kan melden of de RobotCode-extensie actief is en al diagnoses gaf.
- `catalog BESTAND` toont importeerbare keywords en bronpaden in `items`, redenen voor uitsluiting in `reasons` en aanvullende librarygegevens in `notes`. De demo bevat twee bronnen voor Reset Account.
- `suggest BESTAND REGEL KOLOM` gebruikt de cursor direct na de keywordnaam, vanaf 1 in UTF-16-eenheden. Start Session is op regel 6 al zichtbaar. Daarom ontbreekt het in de voorstellen. Vervang in een kopie die regel door vier spaties en `Reset Acc`. Sla op en gebruik `robotclaude suggest tests/demo.robot 6 14` voor twee alternatieven. Elk `edit` bevat de invoegtekst en een UTF-16-offset vanaf 0. `call.start` en `call.end` zijn kolommen vanaf 0 met het einde exclusief.
- `references [PREFIX]` zoekt in de meegeleverde offline keywordlijsten. Zonder prefix verschijnen alle namen. Open Brow levert Browser en SeleniumLibrary. `hits` vermeldt herkomst, pakket, versie en lokale beschikbaarheid. Een referentie bewijst geen installatie.

Voeg desgewenst `--root MAP` toe voor een andere projectmap. BESTAND is relatief aan die map. Gebruik `--interpreter PAD` met een absoluut pad voor dezelfde omgevingsmetadata als in de editor. Zonder die optie geldt de Python-omgeving van de CLI. De gekozen interpreter start niet. De CLI gebruikt voor projectinstellingen `pyproject.toml`. Een overschrijving via VS Code geldt alleen in de editor.

Alle vier geven JSON op stdout en wijzigen niets. Exitcode 0 geldt ook bij nul treffers. Bekijk `notes` en `reasons` voor beperkingen. Bij gedeeltelijke analyse staan de fouten in `errors` of `issues` en is de exitcode 2. Bij een onbruikbaar doel of foutieve argumenten verschijnt de fout op stderr met exitcode 2.

## Verdeling van tests

| Bestaande controle | Onafhankelijk bewijs in Python | Behouden editorproef |
| --- | --- | --- |
| `status.test.ts` en `host/status.cjs` | `SourceCliTest.test_protocol` vergelijkt configuratie en projectstempel. `test_incomplete_and_invalid` controleert ontbrekende metadata en ongeldige configuratie. | Activering, extensieversie, beschikbare runtime, publieke diagnoses en abonnementen |
| `host/catalog.cjs` met buffers en standaardcatalogus | `CatalogTests.test_changes_and_warm_reads`, `test_visibility` en `SourceCliTest.test_protocol` controleren herladen, indirecte zichtbaarheid, Collections en bronpaden. | Configuratiewissel, onopgeslagen wijziging, vernieuwen en verouderde actie |
| `completion-provider.test.ts` en `host/matrix.cjs` | `SourceCliTest.test_scope_and_cursor` en `test_protocol` controleren cursorbereik, gelijke namen, indirecte imports en CRLF. | Annuleren, vertraagde antwoorden, verder typen, selectie, RobotCode en Undo |
| `host/catalog.cjs` met externe keywords | `References.test_lookup`, `test_independent` en `test_completion_only` controleren versies, integriteitsfouten en bestaande imports. `SourceCliTest` test de publieke routes. | Pakketstatus in de lijst en import na expliciete keuze |

De oorspronkelijke TypeScript-tests blijven bestaan. Ze testen editorinteractie. De server gebruikt protocol 1. `SourceCliTest.test_protocol` vergelijkt voor alle vier de routes volledige JSON met de antwoorden van één blijvend serverproces, inclusief kandidaat-ID’s, redenen, revisies en stempels. De [hostproef](../../integration-tests/host/parity.cjs) vergelijkt daarnaast opgeslagen invoer met de daadwerkelijk getoonde bronnen, projectstatus, importbewerkingen en referenties.

De bronproef met Python 3.13.17 uit de projectomgeving slaagde voor negen catalogustests, vier referentietests en drie nieuwe testgroepen met een tijdelijke parser voor de vier bronopdrachten. De gezamenlijke pakketproef controleert dezelfde tests met het geïnstalleerde toegangspunt.
