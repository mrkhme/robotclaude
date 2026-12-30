# Catalogusmeting
Windows x64, i9-14900HX, Node 26.13.1. Draai npm run test:unit -- catalog.test.ts --reporter=verbose. Per grootte twintig nieuwe catalogi met één statisch keyword per gegenereerde resource, prefix Keyword 9 en vijf warme zoekopdrachten per opbouw. Koud omvat lezen uit geheugen, parsen en eerste zoekactie, exclusief schijf en editorstart. De leesteller bleef op 20 × het aantal bestanden.

| Resources | Koud p50 / p95 (ms) | Warm p50 / p95 (ms) |
| --- | --- | --- |
| 100 | 0,315 / 0,857 | 0,082 / 0,162 |
| 1000 | 3,794 / 4,865 | 0,848 / 1,687 |

## Completion in de editor

2026-12-30, dezelfde Windows-machine: `npm run test:unit -- catalog.test.ts --reporter=verbose` gaf bij herhaling warme p95's van 0,119 ms voor 100 en 0,756 ms voor 1000 resources. De eerdere meting hierboven was respectievelijk 0,162 en 1,687 ms.

Met VS Code 1.151.1 en RobotCode 2.9.0 mat `$env:MATRIX='1'; npm run test:integration` in de geïsoleerde demo de volledige `vscode.executeCompletionItemProvider`-aanroep voor prefix `Log`. Na vijf opwarmingen en 30 metingen per instelling was de p95 eerst 10,717 ms met RobotClaude-completion uit en 10,837 ms aan (verschil +0,120 ms). Een tweede run gaf 9,656 ms uit en 7,637 ms aan (verschil -2,018 ms); die variatie verhindert een harde conclusie over de overhead. De tweede run controleerde dat de lijst in beide gevallen RobotCode bevatte en alleen bij inschakeling de kandidaat van RobotClaude.

Dit is een kleine demo met meerdere providers en editoroverhead, geen meting van de catalogus met 100 of 1000 resources. De editorwaarden zijn daarom niet rechtstreeks aftrekbaar van de pure Node-meting; herhaal de meting bij prestatieproblemen of een andere fixture.
