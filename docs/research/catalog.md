# Catalogusmeting
Windows x64, i9-14900HX, Node 26.13.1. Draai npm run test:unit -- catalog.test.ts --reporter=verbose. Per grootte twintig nieuwe catalogi met één statisch keyword per gegenereerde resource, prefix Keyword 9 en vijf warme zoekopdrachten per opbouw. Koud omvat lezen uit geheugen, parsen en eerste zoekactie, exclusief schijf en editorstart. De leesteller bleef op 20 × het aantal bestanden.

| Resources | Koud p50 / p95 (ms) | Warm p50 / p95 (ms) |
| --- | --- | --- |
| 100 | 0,315 / 0,857 | 0,082 / 0,162 |
| 1000 | 3,794 / 4,865 | 0,848 / 1,687 |
