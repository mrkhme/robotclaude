# Padherstel in de editor

Na [de automatische catalogus](automatic-catalog.md) is de [RobotCode-vergelijking](keyword-discovery.md) opnieuw naast de editorproef gelegd. RobotCode 2.9.0 levert de diagnoses. De basis-CLI heeft geen analyseopdracht. Analyze en Robocop 9.6.1 bieden geen gezamenlijke selectie met buffercontrole en Undo.

In de [host](../developer/resource-repair.md) was de bron robotcode. In beide bestandstypen markeerde ResourceNotFound op regel 2 precies oud.resource (UTF-16, nulgebaseerd 12 tot 24). Op regels 6–9 begon KeywordNotFound bij 4 en eindigde bij 16, 15, 16 en 16. DataError op Log besloeg op regel 10 posities 4 tot 7. Vóór de wijziging was er geen actie die het pad op basis van die vier aanroepen verving.

Na de wijziging toonde authentication.resource 4/4 en beide deelbronnen 2/4. De Quick Fix behield commentaar en CRLF. De argumentfout leverde geen padactie op. De gecombineerde diff kon worden geannuleerd en verliep bij een gewijzigde bron. De geaccepteerde combinatie behield het tweede overgeslagen pad en kon in één keer worden hersteld. Statische dekking garandeert geen semantische gelijkwaardigheid. Controleer de gekozen implementatie.

## Pakketproef 0.12.0

Bron 95f2149ba56fee7c5dc1c609c1dbc0d3ab3c77d3. Start via C:\Users\Mark Henneman\RobotClaude-Test\0.12.0-95f2149\Start.cmd. Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. SHA-256 na installatie met demo.ps1.

~~~
F3432B3F81A8C290CCF6C28CAF7A90D4EE3E74C1F621F454F709EC68FC985E47  RobotClaude-0.12.0.vsix
D48CA1089ADF309EAB523498853264E47889D5781220F1AD3AC60D75F8FCA88C  robotframework_robotclaude-0.12.0-py3-none-any.whl
2C708C8B3DDCA3246C36C630F9960196C0A8C7FA4D1CA708FF82C9B454A9C0AD  runtime-0.12.0.zip
~~~

Verify slaagde met 53 Python-tests, 42 unit-tests en 39 hosttests. De geïnstalleerde VSIX slaagde voor 38 hosttests plus status zonder RobotCode. Start.cmd opende de demo twee keer met een normale afsluiting. Vier demo-acties met Undo OK, dry-run geslaagd en CLI zonder bevindingen. Tijden in ms volgens de [prestatieproef](performance.md). De routes tonen p95 voor resource en library.

| Project | Start | Fix R | Fix L | Aanvullen R | Aanvullen L | Diff | Controle | MiB samen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| small | 7088 | 16.7 | 34.5 | 20.5 | 18.4 | 139.5 | 388.1 | 281 |
| large | 8831 | 25 | 33.4 | 34.8 | 24.8 | 137.4 | 548.8 | 286 |
