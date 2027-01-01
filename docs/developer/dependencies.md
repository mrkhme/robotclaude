# Suiteafhankelijkheden testen

Bouw de [beheerde kern](releasing.md) en gebruik de geïsoleerde host. Voer vanuit de projectroot uit.

```powershell
npm run wheel
npm run test:python
npm run runtime
npm run build
npm run test:unit
npm run test:integration
```

## Eén inventaris

[Project](../../python/src/robotclaude/domain.py) verwerkt bufferwijzigingen en verwijderingen. Een JSONL-aanvraag met `method: "graph"` levert knopen, directe pijlen, het aantal bekende suites, dekkingsmeldingen en de stempel van die momentopname. De [graaf](../../python/src/robotclaude/graph.py) leest geen bestanden. De knoop-ID is een relatief pad of `lib:` met de statische modulenaam. De regel van een pijl telt vanaf nul. De pijl bevat het aantal constructorargumenten en waar mogelijk de alias. Waarden kunnen geheimen of absolute paden bevatten en blijven daarom in de bron. De library-installatie is ongeverifieerd.

[De kerntest](../../python/tests/test_graph.py) gebruikt twee suites die via verschillende bestanden met dezelfde naam naar Common.resource en Collections leiden. De losse resource blijft zichtbaar. Vergelijk na omkering van de invoervolgorde de volledige uitvoer. De cyclustest bevat een zelflus, een tweerichtingsverbinding en één inkomende pijl. De iteratieve componentenanalyse laat de gewone inkomende pijl en een keten van 1500 imports ongemarkeerd.

## Selectie en diepte

[De opdracht](../../vscode/src/dependencies.ts) gebruikt de projectmap van de aangeklikte URI. De paletopdracht neemt het hele actieve project. Controleer bij een geselecteerde map dat ook geneste resources afstand nul krijgen. Meet diepte op de bestanden, vóór filters en mapgroepering. Vergelijk bij `usage: true` de bevindingen op opgeslagen invoer met `Project.check()`. Gebruik hiervoor de JSON-uitvoer op niveau Files. De Mermaid-labels bevatten geen regelnummers.

## Host en uitvoer

[De hosttest](../../integration-tests/host/dependencies.cjs) gebruikt gedeelde bronnen, een losse cyclus en een gewijzigde buffer. Vergelijk de [uitvoermatrix](releasing.md#diagrammen-vergelijken-in-0200) vóór bufferwijzigingen. Controleer dat een onafhankelijke suite buiten een gerichte selectie wegblijft en in de projectgraaf verschijnt. Vervang een import in een buffer door een ontbrekend pad. VS Code meldt de beperking buiten het diagram en de bronbestanden op schijf blijven bytegelijk.

Controleer met de [Python-tests](../../python/tests/test_diagram.py) en [clienttest](../../vscode/tests/unit/dependencies.test.ts) de uitvoerbeveiliging en de verwerking van onbetrouwbare labels. Herhaal de [gebruikersproef](../user/dependencies.md) in een eigen testmap. Controleer het standaardpad, een nieuwe submap, precies één Mermaid-blok, de afwezigheid van begeleidende tekst en van het absolute projectpad. Voeg eigen tekst aan de uitvoer toe en controleer dat opnieuw genereren die tekst bewaart.

## Bewaarde routes

Gebruik de testmap `$p` uit de [pakketbouw](releasing.md). Sluit het demovenster. De extra proef gebruikt de [twee suites](../../examples/routes/First.robot) naast de demo en controleert de gedeelde library en de losse cyclus. Laat het testvenster op de voorgrond.

```powershell
$env:RC_PROFILE = $p
node -e "const h=require('./scripts/host.cjs'),path=require('path');require('@vscode/test-electron').runTests({vscodeExecutablePath:h.code,launchArgs:[...h.args,path.join(h.base,'routes')],extensionDevelopmentPath:path.resolve('integration-tests/runner'),extensionTestsPath:path.resolve('integration-tests/host/routes.cjs')}).catch(()=>process.exitCode=1)"
Remove-Item Env:RC_PROFILE
```
