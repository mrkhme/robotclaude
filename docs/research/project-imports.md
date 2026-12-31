# Projectbrede imports

De SHA-256 van de bewaarde VSIX van 0.9.0 komt overeen met [de pakketproef](dependencies.md). De [RobotCode-vergelijking](robotcode-overlap.md) voor 2.9.0 toont config en profiles in de basis-CLI, diagnoses in analyze en dubbele imports in Robocop 9.6.1. De editor levert zichtbare aanvullingen en diagnoses. Geen van die proeven leverde de ontbrekende projectbrede bronkeuze met bewerking en Undo. Gebruik RobotCode voor de diagnose en laat de kern uitsluitend aanvullend zoeken.

## Nulmeting op 0.9.1

Alle zes [hostgevallen](../developer/project-imports.md) slaagden. Voor beide aanroepers leverde KeywordNotFound de verwachte Quick Fix. Ctrl+Space en Fix All gaven dezelfde relatieve import, telkens met één Undo. Met ResourceNotFound voor oud.resource of LibraryNotFound voor MissingDeepLibrary bleef KeywordNotFound bestaan. Geen van de drie routes voegde iets toe. De catalogus wees de onbekende afhankelijkheid in het doel aan. De diepte was dus geen blokkade.

De [kerntests](../../python_tests/test_domain_catalog.py) onderscheiden onzekerheid in het doel van een onveilige kandidaat. De veilige a.robot blijft beschikbaar naast bad.resource met Library:missing. De test dekt ook private tags, ongeldige syntax, gewijzigde buffers, Tasks, Test Cases en verplaatsing. De bestaande tests beschermen indirecte zichtbaarheid, cycli en mapgrenzen. Resterend risico is een bestandsevent dat pas na acceptatie arriveert.

Ook met een gedeelde tussenmap blijft het pad relatief. Vanuit web/team/tests/login/api/case.robot leveren de drie kernroutes voor web/team/shared/n1/n2/auth.robot exact ../../../shared/n1/n2/auth.robot.

## Pakketproef 0.10.0

Bron 8ed2ba010fa77465dd47ef464d4bad2d7e26656c. Start via `C:\Users\Mark Henneman\RobotClaude-Test\0.10.0-8ed2ba0\Start.cmd`. Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. SHA-256 uit de geïsoleerde installatie van demo.ps1.

~~~
F13860E92538A932D6520B4E8B947B62BB0E72D33B58DF7C29843632DADA22AE  RobotClaude-0.10.0.vsix
C1C06495EBE7ACA66EEC7CBA29C76A9099A0654820DF43CBAF413D83A01B8E4C  robotframework_robotclaude-0.10.0-py3-none-any.whl
7FD9C1B88AD3FB5777C8223321FDE71C9A005DCF9ADB08F86CF92000EF26047D  runtime-0.10.0.zip
~~~

Na npm ci, setup en doctor slaagden verify (48 Python, 42 unit, Robot-fixtures en 35 hosttests), de uitgebreide Python-reeks (49), package en de geïnstalleerde matrix (33 met en één zonder RobotCode). De zes gevallen van de nulmeting bleven gelijk. Twee starts via Start.cmd en normale afsluitingen, daarna vier demo-acties met Undo OK. CLI op de demo gaf complete true, nul fouten en nul bevindingen. De dry-run slaagde.

| Project | Start ms | Fix resource/library p95 | Aanvullen resource/library p95 | Diff p95 | Controle p95 | MiB samen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Klein | 7209 | 14,5 / 13,5 | 19,8 / 26 | 133,3 | 384,9 | 335 |
| Groot | 8687 | 20,2 / 21,4 | 30,6 / 21,3 | 134,4 | 555,8 | 287 |

Alle tijden in ms, binnen de [grenzen](performance.md). Eén warme aanvulling op het grote project kostte 277,5 ms. Geen time-outs.
