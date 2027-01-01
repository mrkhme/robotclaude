# Projectgraaf

## Afbakening 0.20.0

Op 1 januari 2027 opnieuw gecontroleerd met het manifest in .vscode-test/dev en de [overlapproef](dependencies.md) in .venv/overlap. RobotCode 2.9.0 biedt de keywordboom, documentatie en navigatie. De CLI noemt analyze, config en profiles. De optionele analyzer biedt volgens `analyze code --help` tekst, JSON, SARIF, GitHub en GitLab. `robocop list reports` bevat onder andere statistieken, JSON, SARIF en SonarQube. Geen van deze ingangen exporteert voorwaartse importpaden per map, bestand of keyword met dieptelimiet naar Mermaid. Daarom breiden we uitsluitend de bestaande lokale graaf uit en hergebruiken we de importcontrole. De [gedeelde kern](shared-core.md) en het [Python-product](python-product.md) zijn eerder getest.

## Analyseproeven 0.20.0

Het geïnstalleerde wheel leverde zonder editor met `robotclaude graph . --dependencies tests/shopping --level keywords --depth 2 --format mmd` de keten Checkout → Shop → Collections met Pay op de eerste pijl. De [keywordtests](../../python/tests/test_graph_keywords.py) controleren tellingen, aliases en ontbrekende of ambigue bronnen. Een ring van 1500 resources met elk één aanroep naar de opvolger leverde in 2,67 s 1500 gelabelde pijlen.

Mermaid 11.17.2 in een geïsoleerd Edge-profiel renderde zes SVG’s met verbindingen uit de drie niveaus, telkens als Markdown-blok en zelfstandige MMD met markering. De invoer bestond uit examples/routes, gelijknamige geneste bestanden en labels met tellingen en onveilige tekens. De renderer hoort alleen bij de proef.

De [hosttest](../../integration-tests/host/dependencies.cjs) vergeleek drie niveaus × vijf dieptes × twee formaten en de aparte suite met de CLI. Ook de twee standaardkeuzes met Enter, een gewijzigde bronbuffer en een onopgeslagen doel zijn gecontroleerd. De projectgraaf met 200 extra resources opende in 450 ms. De eerste volledige hostrun verloor focus vóór Undo in de conflicttest. De open buffer van tests/conflict.robot bevatte daardoor twee extra imports tegenover de CLI. De graafvergelijking en de aanvultest voor diepe imports slaagden op een verse fixture. Bij herhaling liep de conflicttest tegen een time-out aan. Na extra wachttijd voor annuleren en herstel van de editorfocus slaagden alle zeven Fix All-tests.

## Pakketproef 0.20.0

Broncommit `3c015a7866fc36467d2e1b64e7461cbbaeb50c66`. Start met `C:\Users\Mark Henneman\RobotClaude-Test\0.20.0-3c015a7\Start.cmd`. De [snelstart](../user/getting-started.md#projectdiagram-en-conversie) gebruikt de meegeleverde demo. De vijf pakketbestanden uit SHA256SUMS.txt zijn afzonderlijk gecontroleerd.

```text
90D6BD912C93D1047D024B990EE0C5F11701136C72DE8980B70431141ABC12D3  RobotClaude-0.20.0.vsix
747461489697B2A5F8561E4E381EF0CF7549837F831134DC6B76BD2B6281B900  robotframework_robotclaude-0.20.0-py3-none-any.whl
99DA05E0F5153B92B7505B9B385A081B7CD42F52AC78544E47F5F31919D34C15  runtime-0.20.0.zip
```

In een aparte Git-werkmap op de broncommit slaagden npm ci, setup, doctor, de wheel-, runtime- en clientbouw, package en scripts/demo.ps1. De laatste volledige npm run verify met de geïnstalleerde VSIX en RobotCode 2.9.0 slaagde met 112 Python-tests, 43 clienttests, de Robot-proeven en 53 hosttests. De 30 diagramvergelijkingen slaagden ook hier. De projectgraaf met 200 extra resources opende in 599 ms.

Bij de schone checkout waren drie JSON-testbestanden naar CRLF omgezet. De testbestanden zijn teruggezet op LF voor Prettier. Bij een andere uitvoeringsvolgorde liet de Markdown-proef na Undo een niet-ondersteunde suite achter. Dat maakte de importcontrole onvolledig. De test verwijdert nu haar eigen tijdelijke doel na controle. Deze wijzigingen raken alleen de testomgeving. Bij de gerichte herhaling met Markdown vóór markering en importcontrole slaagden alle vijf tests.

Start.cmd opende tweemaal demo.robot in het eigen profiel. Beide vensters zijn normaal afgesloten. Vóór en na de herstart slaagden de geïntegreerde terminal, vier Undo-proeven, vier workshopcontroles en de bytevergelijking met de meegeleverde CLI voor project-files-depth-all.md en tests-demo-keywords-depth-2.md. CLI.cmd gaf geen bevindingen. De routes-proef en de status zonder RobotCode slaagden ook. Gebruik uitsluitend de bij elkaar horende VSIX en runtime uit deze map. Er is niets gepubliceerd.

Twee aparte meetprofielen, per route 30 warme metingen. Tijden in ms, voor de aanbiedingsroutes eerst resource en daarna library. Geheugen omvat de host en de kern. Beide reeksen bleven binnen de [grenzen](performance.md).

| Project | Start | Quick Fix p95 | Aanvullen p95 | Fix All p95 | Controle p95 | MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Klein 1 | 8172 | 15,3 / 18,9 | 21,6 / 17,2 | 19,4 | 387,6 | 290 |
| Groot 1 | 9811 | 23,6 / 19,3 | 37,5 / 17,6 | 134,5 | 548,0 | 296 |
| Klein 2 | 8514 | 19,0 / 23,8 | 19,3 / 18,8 | 25,6 | 386,3 | 291 |
| Groot 2 | 9285 | 38,2 / 24,2 | 7,0 / 11,8 | 126,3 | 450,4 | 302 |

## Eerste proefversie 0.20.0

De pakketmatrix slaagde voor alle 30 combinaties. De projectgraaf met 200 extra resources opende in 577 ms. De conflicttest gaf bij de eerste herhaling na annuleren false terug (52/53 hosttests). Bij aparte herhaling slaagde de hele Fix All-reeks (7/7). Terminal, Undo, workshop, routes en beide grafen uit de snelstart slaagden, ook de vergelijking op de demo na herstart. De status zonder RobotCode is gecontroleerd.

Fix All overschreed op de grote fixture de [grens](performance.md) van 250 ms met p95 287,0 en 376,7 ms. De andere grenzen zijn gehaald. De graafmodule wordt bij Fix All niet geladen. Bij profilering van de grote fixture nam het controleren en lezen van 210 paden circa 128 ms per inventarisatie in beslag. Na review of graph was de inventaris actueel maar de keywordcatalogus nog leeg. Daardoor las het eerste voorstel alle bestanden opnieuw, gevolgd door de verplichte actuele controle. De volgende bouw hergebruikt de inventaris voor het eerste voorstel. Bij een keuze, verversing, gewijzigde resource of eindcontrole blijft de volledige controle gelden. De [regressietest](../../python/tests/test_domain.py) verwijdert een bron tussen voorstel en verversing. Alle 112 Python-tests slaagden.

Broncommit `a503ced88004ea571157e9e7a37aa6ab2dcc5746`. Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. Start met `C:\Users\Mark Henneman\RobotClaude-Test\0.20.0-a503ced\Start.cmd` en volg de [snelstart](../user/getting-started.md#projectdiagram-en-conversie).

De VSIX bevat vijf bestanden. Het demoscript controleerde de geïnstalleerde bundel, de CLI en vijf Robot-dry-runs. De CLI vond geen importproblemen. De drie bewaarde pakketten kwamen overeen met SHA256SUMS.txt.

```text
E47ABA6EB5DC5F4BCA83DB8BAD63E6C63346627AAB4249B28AF05226D3950BC9  RobotClaude-0.20.0.vsix
B1AD4310F886A4877C6DB6D2E94D7100D23B0CC7ECCABC92C7B05BD4A778ACB0  robotframework_robotclaude-0.20.0-py3-none-any.whl
052CCE0FB2F8A18308F1CF90AED435C5386BF4E9672050037458F3EF0F6092FB  runtime-0.20.0.zip
```

## Projectgraaf in 0.16.0

Op Windows met VS Code 1.151.1 heb ik de opdrachten in het geïsoleerde manifest van RobotCode 2.9.0 opnieuw gecontroleerd. De keywordboom, navigatie en documentatie blijven bij RobotCode. In de [proefomgeving](dependencies.md) bevestigden robotcode --version, robotcode analyze code --help en robocop list reports de beschikbare rapporten. De optionele analyzer rapporteert diagnoses in tekst, JSON, SARIF en CI-formaten. Robocop biedt onder meer JSON en SonarQube. Geen van deze ingangen exporteert alle directe projectimports als Mermaid in Markdown.

De editor vraagt de bestaande graph van de [gedeelde kern](shared-core.md) zonder selectie of richting op. Dezelfde aanvraag controleert vlak voor het schrijven de momentopname.

## Lokale pakketproef

Broncommit `f18c2322694f53569fe299a92e0883bc1f90c0b7`. De [snelstart](../user/getting-started.md) gebruikt `C:\Users\Mark Henneman\RobotClaude-Test\0.16.0-f18c232\Start.cmd`. Naast dit script staan de VSIX, de demo, de routes en de eigen interpreter. De pakketcontrole vond vijf bestanden in de VSIX. De geïnstalleerde bundel was bytegelijk aan de build. SHA-256 uit het bewaarde profiel volgt hieronder.

```text
18D60A8D601CF7CFD10FEFD6DDF2CD0FEABA4AAFC0C81907F574E784969E2D0D  RobotClaude-0.16.0.vsix
2BB3E0F93FAFD7E812475FADD6236ABE7517E8FCAC0DD4EDD4457003D978AD90  robotframework_robotclaude-0.16.0-py3-none-any.whl
27B40315D2AF9294856098ED774D20EFBB695936CCD99681B062295555727E7D  runtime-0.16.0.zip
8B3A1C38246193605D26382686F4B2120AC1BB0695EA4A9D593E7C0DD50A0AB3  runtime.json
A46196098D92A30CB8B68C426D8D9A35B048D7936FC2CD9959B8C5C6F57524C8  robotframework-7.5.1-py3-none-any.whl
```

## Resultaten

De volledige verificatie slaagde met 60 Python-tests, 43 unittests, Robot Framework en 46 hosttests. De geïnstalleerde VSIX slaagde met RobotCode 2.9.0 voor 45 hosttests en zonder RobotCode voor de statusproef. De projectproef controleerde de standaardlocatie, een nieuw aangemaakte submap, een onafhankelijke suite bij elke selectie, een onopgeslagen bron, een gewijzigd doel en 200 extra resources. In routes/dependency-graph.md komen beide suites via eigen Steps.resource bij Common.resource en Collections. De losse cyclus blijft zichtbaar.

De eerste [prestatieproef](performance.md) stopte bij de nacontrole van Fix All in het kleine project. Undo herstelde de tekst, maar de gecombineerde wachtvoorwaarde voor de actieve editor en twee RobotCode-diagnoses verliep na 30 seconden. De log onderscheidt de twee voorwaarden niet. De ongewijzigde herhaling in een nieuw meetprofiel met hetzelfde pakket slaagde voor beide formaten zonder time-outs. De oorzaak van de eerste uitval blijft onzeker. De tabel geeft de start en p95 in ms, per route eerst resource en dan library, en het gezamenlijke geheugengebruik.

| Project | Start | Fix R | Fix L | Aanvullen R | Aanvullen L | Fix All | Controle | MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Klein | 7538 | 20,7 | 25,5 | 22,1 | 20,4 | 22,5 | 399,4 | 290 |
| Groot | 9115 | 30,1 | 19,9 | 28,4 | 17,5 | 133,3 | 537,9 | 298 |

In een tijdelijke .code-workspace met demo en routes leverde de opdracht vanuit tests/demo.robot alleen de demo op en vanuit First.robot alleen routes. Een apart profiel zonder runtime toonde Runtime installeren. Start.cmd opende de demo tweemaal met eigen profiel en extensiemap. Beide vensters zijn normaal gesloten. De [demoproef](../developer/releasing.md#bewaarde-demo-na-herstart) gaf vier keer Undo OK, voor Quick Fix en aanvullen met auth.resource en Collections. De dry-run slaagde en CLI.cmd --format json gaf complete true, zonder fouten of bevindingen. De visuele weergave blijft afhankelijk van de gekozen Markdown-viewer.
