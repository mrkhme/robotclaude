# Van TypeScript naar Python voor projectgrafen

## Referentie en overlap

De vergelijking van 1 januari 2027 herhaalde [de proef naast RobotCode](dependencies.md) voor de editoropdrachten van RobotCode 2.9.0, `robotcode analyze code --help` en `robocop list reports`. Er was geen Markdown-export met alle directe importpaden en cycli. De [bestaande Python-graaf](../../python/src/robotclaude/graph.py) bepaalt nog steeds de verbindingen, bereikbaarheid en optionele gebruiksmarkeringen. [De export](../../python/src/robotclaude/diagram.py) maakt ook de onzichtbare integriteitsmarkering. De editor controleert de ontvangen markering en beschermt de bestemming bij opslaan.

Op bronversie 0.17.1 leverde `Project.request` met `method="graph"` de invoer voor de oorspronkelijke functie `diagram` in `src/diagram.ts`. De SHA-256 over de UTF-8-uitvoer met LF, inclusief de markering uit `src/dependencies.ts`, is de referentie voor de publieke CLI.

| Voorbeeld | Gebruik controleren | SHA-256 |
| --- | --- | --- |
| demo | uit | `c6adbf5b632087fbe8dae8d252f00faf7550a75e81836415d7a8e26384862a40` |
| routes | uit | `793d64b3b8c80121ef5ecefa0a30c957626f5a2d593deeb5467fb6489c7c1c95` |
| routes | aan | `7685aa9295c1f7a3087f517567ef1d3a8ffaf87da3074aac139d29af900cf6c8` |

## Zelf herhalen

Voer na de wheelbouw vanuit de projectroot onderstaande opdrachten uit.

```powershell
.venv/Scripts/python.exe -I -m unittest discover -s python/tests -p test_diagram.py
.venv/Scripts/robotclaude.exe graph examples/routes
.venv/Scripts/robotclaude.exe graph examples/routes --usage
.venv/Scripts/robotclaude.exe graph examples/routes --format json --impact lib:Collections
.venv/Scripts/robotclaude.exe graph examples/routes --dependencies links/Steps.resource
```

De laatste twee opdrachten laten respectievelijk twee suites en het pad naar Common.resource en Collections zien. Een weggefilterde suite telt nog mee voor bereikbaarheid. Bij meerdere startpunten vermeld je de projectrelatieve paden of library-ID’s na dezelfde optie. Gebruik `--interpreter` met een absoluut pad voor aanvullende pakketmetadata. De opdracht start deze interpreter niet.

Standaard verschijnt Markdown op stdout, bij onvolledige analyse met meldingen op stderr. JSON bevat `nodes`, `edges`, `suites` en `errors`. De regelnummers in JSON beginnen bij nul, in Mermaid bij één. Exitcode 0 betekent dat de graaf zonder analysefouten is opgebouwd. Een gemarkeerde cyclus is mogelijk. Exitcode 2 betekent onvolledige analyse of verkeerde invoer. Een ongeldige selectie geeft alleen een fout op stderr. Er wordt geen bestand aangemaakt of gewijzigd.

## Dekking per scenario

| Oorspronkelijke test | Nieuwe controle |
| --- | --- |
| test/unit/dependencies.test.ts · labels blijven data en markeringen behouden hun betekenis | [DiagramTest.test_labels_and_markings](../../python/tests/test_diagram.py) gebruikt dezelfde vier knopen, kwaadwillige labeltekst en twee pijlen. De test controleert het ontbreken van actieve instructies, precies één blok, de markeringen en de integriteit. |
| test/unit/dependencies.test.ts · projectkeuze, actualiteit, links en bestaande uitvoer | [Clienttest](../../vscode/tests/unit/dependencies.test.ts) behoudt de controle op projectkeuze, gewijzigd antwoord, padgrenzen, hardlinks, junctions en handmatige wijzigingen. Ook een beschadigd antwoord wordt geweigerd. |
| test/host/dependencies.cjs · gedeelde bron, map, multiselectie, gewijzigde buffer en ontbrekend doel | [Integratietest](../../integration-tests/host/dependencies.cjs) behoudt de editorcontroles en vergelijkt de Markdown met het geïnstalleerde CLI-programma, met en zonder gebruikscontrole. Na een bufferwijziging blijft de CLI de opgeslagen versie tonen. |

De aanvullende Python-tests controleren de drie referentie-uitvoeren, gefilterde afhankelijkheden, impact, verborgen suites, een losse cyclus, een ontbrekend importdoel en ongeldige opties. Zie ook [de graaftests](../../python/tests/test_graph.py) voor onder meer de keten van 1.500 verbindingen, de terugpaden, de buffers en het gebruik per importregel.

De vier nieuwe Python-tests en de acht bestaande graaftests slaagden vóór verwijdering van de TypeScript-export en de test voor labels. De vier nieuwe tests slaagden ook tegen het geïnstalleerde wheel. De resterende Vitest-clienttest, ESLint en Prettier slaagden op de gewijzigde clientbestanden. De gezamenlijke hostproef staat in [het migratieverslag](python-product.md).
