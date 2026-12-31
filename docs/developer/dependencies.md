# Suiteafhankelijkheden testen

Bouw de [beheerde kern](releasing.md) en gebruik de geïsoleerde host. Voer vanuit de projectroot uit.

```powershell
npm run wheel
npm run test:python
npm run runtime
npm run build
npm run test:integration
```

## Eén inventaris

[Project](../../robotclaude/domain.py) verwerkt bufferwijzigingen en verwijderingen. Een JSONL-aanvraag met `method: "graph"` levert knopen, directe pijlen, het aantal bekende suites, dekkingsmeldingen en de stempel van die momentopname. De [graaf](../../robotclaude/graph.py) leest geen bestanden. De knoop-ID is een relatief pad of `lib:` met de statische modulenaam. De regel van een pijl telt vanaf nul. De pijl bevat het aantal constructorargumenten en waar mogelijk de alias. Waarden kunnen geheimen of absolute paden bevatten en blijven daarom in de bron. De library-installatie is ongeverifieerd.

[De kerntest](../../python_tests/test_graph.py) gebruikt twee suites die via verschillende bestanden met dezelfde naam naar Common.resource en Collections leiden. De losse resource blijft zichtbaar. Vergelijk na omkering van de invoervolgorde de volledige uitvoer. De cyclustest bevat een zelflus, een tweerichtingsverbinding en één inkomende pijl. De iteratieve componentenanalyse laat de gewone inkomende pijl en een keten van 1500 imports ongemarkeerd.

## Selectie en markeringen

Gebruik `starts` met één of meer actuele ID’s en `direction` met `impact` voor importeurs of `dependencies` voor doelen. Het resultaat bevat de oorspronkelijke pijlrichting. De test voor impact telt een suite met twee routes eenmaal. Een verdwenen startpunt of pad buiten de graaf geeft een fout. De editor moet daarnaast de projectmap, procesinstantie en revisie controleren.

De tests voor bereikbaarheid onderscheiden een losse resourcecyclus, een ontbrekende import en een suite die door de selectie verdwijnt. Alleen `usage: true` activeert de bestaande importcontrole met de al geparste bestanden. Vergelijk de opgeslagen invoer met `Project.check()`, het contract van `robotclaude check imports . --format json`. Tel bij iedere pijlregel één op voor de CLI. Een lege bibliotheekinstelling overschrijft de projectcatalogus in de test en maakt de gebruiksconclusie onzeker.

## Host en export

[De hosttest](../../test/host/dependencies.cjs) maakt tijdelijk First.robot en Second.robot aan. First importeert sub/Left.resource en sub/Right.resource, Second alleen Right. Beide resources importeren ../Common.resource met Library Collections. De losse Loop.resource verwijst naar zichzelf. Controleer bij impact van Common, van beide deelbestanden en van de map sub steeds twee suites. Vervang de import in de buffer van Right door Missing.resource. Er blijft één bekende suite met een dekkingswaarschuwing. Alle bestanden op schijf moeten bytegelijk blijven.

Herhaal voor een handmatige export de fixture in een eigen testmap. Kies alleen uitgaande imports van First.robot en exporteer naar een nieuw Markdown-bestand. Controleer in de Mermaid-bron de ketens First → Left → Common → Collections en First → Right → Common → Collections. Second en Loop vallen buiten de selectie. Controleer ook de legenda en de afwezigheid van het absolute projectpad. Annuleer een tweede export en vergelijk de bytes van de eerste export.

## Bewaarde routes

Na de pakketbouw met de testmap in $p draait deze extra proef op de [twee suites](../../examples/routes/First.robot) naast de demo. De test kiest Collections uit de gevonden libraries en controleert de impact van de actieve resource en de losse cyclus. Laat het testvenster op de voorgrond.

```powershell
$env:RC_PROFILE = $p
node -e "const h=require('./scripts/host.cjs'),path=require('path');require('@vscode/test-electron').runTests({vscodeExecutablePath:h.code,launchArgs:[...h.args,path.join(h.base,'routes')],extensionDevelopmentPath:path.resolve('test/runner'),extensionTestsPath:path.resolve('test/host/routes.cjs')}).catch(()=>process.exitCode=1)"
Remove-Item Env:RC_PROFILE
```

De [weergavetest](../../test/unit/dependencies.test.ts) gebruikt een testdubbel voor de webview en opslagdialoog. Hij controleert de bronregel, selectie, onbekende berichten, onbetrouwbare tekst, annulering, overschrijfbevestiging en het blokkeren van acties na procesuitval. De echte host wacht op voltooiing van Mermaid en voegt in de laatste proef 200 resources toe. De titel toont alleen de rendertijd.
