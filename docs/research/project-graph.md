# Projectgraaf in 0.16.0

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
