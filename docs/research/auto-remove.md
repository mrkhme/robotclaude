# Automatisch verwijderen in 0.14.0

Zie de [vergelijking met RobotCode](robotcode-overlap.md) en [keuze voor expliciete toestemming](../decisions/ADR-003-importcontrole.md).

De kern controleert de syntaxis en eenduidige herkomst van aanroepen. De editor vergelijkt bij direct opruimen de vorige en huidige analyse, inclusief andere bronnen en catalogus. Een tweede lezing controleert de actualiteit vóór de bewerking. De wachttijd bij typen is 650 ms. Bij opslaan vervalt de actie na 1000 ms. De analyse kent geen gebruikers buiten de werkmap of effecten van initialisatie.

De [Python-proef](../../python_tests/test_removal.py) vergelijkt buffers, indirect gebruik, ambiguïteit, onvolledige invoer, diagram en CLI. De [hostproef](../../test/host/automatic.cjs) controleert de laatste aanroep, gewijzigde bronset, intrekken van toestemming, CRLF, gezamenlijk herstel, Redo en beide opslagredenen op schijf. [Gesimuleerde tijd](../../test/unit/automatic.test.ts) dekt de time-out en mapisolatie.

## Pakketproef 0.14.0

Bron 0b075a245c639d756eb5a544f1e5c5863621c921. Start via C:\Users\Mark Henneman\RobotClaude-Test\0.14.0-0b075a2\Start.cmd. Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. SHA-256 na installatie met demo.ps1.

~~~
95F50C1D7D6497F30C8D5A84417F37A9EC9F7945EB0EBC6A45100FF2822B3142  RobotClaude-0.14.0.vsix
8977DEB9A40017A22244C619EDDC2D800519EBC9EC67EFB54DAA477B60FE9E31  robotframework_robotclaude-0.14.0-py3-none-any.whl
047263A985A08A8F132C6BDCCD4FF692C26C2ECA2075AECF0F48639498F868EC  runtime-0.14.0.zip
~~~

Verify slaagde met 57 Python-tests, 43 unittests en 45 hosttests. De geïnstalleerde VSIX slaagde voor 44 hosttests plus de statustest zonder RobotCode. Start.cmd opende de demo twee keer met een normale afsluiting. Vier demo-acties met Undo OK, dry-run geslaagd en CLI zonder bevindingen. Tijden in ms volgens de [prestatieproef](performance.md). De routes tonen p95 voor resource en library.

| Project | Start | Fix R | Fix L | Aanvullen R | Aanvullen L | Diff | Controle | MiB samen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| small | 7667 | 17 | 25.6 | 24.9 | 19.1 | 131 | 395 | 276 |
| large | 8873 | 28.5 | 19.8 | 22.8 | 24.7 | 140 | 558.4 | 287 |
