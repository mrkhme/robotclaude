# Externe referenties

Na [padherstel](resource-repair.md) geldt de [RobotCode-matrix](keyword-discovery.md) voor 2.9.0. Zichtbare aanvullingen, navigatie en documentatie blijven bij de editor. De basis-CLI, optionele analyze en Robocop 9.6.1 geven geen offline zoeklijst voor afwezige pakketten. De proef gebruikt geen online register in de extensie.

De statische controle van de gepubliceerde distributies levert de volgende versies. De [generator](../../scripts/references.py) controleert de SHA-256-waarden van PyPI en kopieert de distributielicentie. De referenties zijn afgeleide lijsten van publieke namen zonder implementatie of documentatietekst.

| Import | Distributie en versie | Namen | Licentie in distributie |
| --- | --- | ---: | --- |
| Browser | [robotframework-browser 19.3.1](https://pypi.org/project/robotframework-browser/19.3.1/) | 144 | Apache 2.0, LICENSE |
| SeleniumLibrary | [robotframework-seleniumlibrary 6.7.1](https://pypi.org/project/robotframework-seleniumlibrary/6.7.1/) | 182 | Apache 2.0, LICENSE.txt |
| RequestsLibrary | [robotframework-requests 0.9.7](https://pypi.org/project/robotframework-requests/0.9.7/) | 26 | MIT, LICENSE.md |
| DatabaseLibrary | [robotframework-databaselibrary 2.6.0](https://pypi.org/project/robotframework-databaselibrary/2.6.0/) | 27 | Apache 2.0, licenses/LICENSE |
| SSHLibrary | [robotframework-sshlibrary 3.8.0](https://pypi.org/project/robotframework-sshlibrary/3.8.0/) | 34 | Apache 2.0, LICENSE.txt |

De licenties staan herdistributie toe met behoud van de voorwaarden. De JSON-bestanden bevatten de meegeleverde licentieteksten inclusief de MIT-vermelding. De gecontroleerde archieven bevatten geen afzonderlijke NOTICE. Dynamisch toegevoegde namen en een werkende installatie zijn hiermee niet aangetoond. [Herhaalstappen](../developer/external-keywords.md).

De tweede generatie gaf byte-identieke bestanden. De geïsoleerde host toonde New Browser als afwezig zonder actie voor de drie importroutes. De gezamenlijke SHA-256 van beide lockfiles, de demo en de pakketmetadata bleef vóór en na de hostproef 31a7edc6d0d3ef6532be80f122317f5e7024889784c135397e155bb6d454cc10. De runtime zonder interpreter toonde onbekend. De kerntests controleren twee treffers voor Open Browser, de voorrang van lokale metadata en isolatie bij een afwijkende versie of beschadigde JSON.

## Uitbreiding in 0.17.0

De offline catalogus bevat nu ook DatabaseLibrary en SSHLibrary. De generator produceerde twee keer dezelfde vijf SHA-256-waarden. De [kerntest](../../python/tests/test_references.py) controleert de catalogus en de aanvullingen voor `Open` → `Open Connection` en `Connect To D` → `Connect To Database`. Een Library-regel importeert de gekozen module in Robot Framework. Het toevoegen van die regel installeert geen Python-pakket. De suggestie toont beide statussen apart. De [RobotCode-vergelijking](keyword-discovery.md) geldt ook voor deze twee ontbrekende pakketten.

## Pakketproef 0.13.0

Bron 2450fada88597ac05b781bec0942f92563cd11af. Start via C:\Users\Mark Henneman\RobotClaude-Test\0.13.0-2450fad\Start.cmd. Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. SHA-256 na installatie met demo.ps1.

~~~
BF6230F3E7F7DB868C64EF2718AFEEA8E0BC1A2759AC4BF27D27DCC329250EDB  RobotClaude-0.13.0.vsix
2E99EAADC1A0DC4727600F7D5469055DEE2BD59A19D8FD135A9517AFC2FEC601  robotframework_robotclaude-0.13.0-py3-none-any.whl
0361AF3659F087698E177E40F963B5605A474FC56E75A80BAD5BBFD8A7199484  runtime-0.13.0.zip
~~~

Verify slaagde met 55 Python-tests, 42 unit-tests en 40 hosttests. Het pakket slaagde voor 39 hosttests plus status zonder RobotCode. Start.cmd opende de demo twee keer met een normale afsluiting. Vier demo-acties met Undo OK, dry-run geslaagd en CLI zonder bevindingen. Tijden in ms volgens de [prestatieproef](performance.md). De routes tonen p95 voor resource en library.

| Project | Start | Fix R | Fix L | Aanvullen R | Aanvullen L | Diff | Controle | MiB samen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| small | 7692 | 15.6 | 22.7 | 26.4 | 18.9 | 129 | 399 | 277 |
| large | 8739 | 15.6 | 31.1 | 27.3 | 22.8 | 139.4 | 547.5 | 288 |
