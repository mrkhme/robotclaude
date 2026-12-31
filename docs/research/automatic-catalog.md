# Automatische catalogus

De [matrix van stap 2](keyword-discovery.md) laat zichtbare namen in de editor bij RobotCode 2.9.0. De basis-CLI, optionele analyze en Robocop 9.6.1 leveren geen veilige inventaris van niet-geïmporteerde libraries. De lokale aanvulling gebruikt uitsluitend [statische bronnen](../developer/automatic-catalog.md).

De vergrendelde referentie van Robot Framework 7.5.1 bevat 329 publieke namen. BuiltIn 109, Collections 43, DateTime 8, Dialogs 5, Easter 1, OperatingSystem 56, Process 15, Screenshot 3, String 32, Telnet 20 en XML 37. Het verschil met de 43 namen uit examples/demo/Collections.json is leeg. De generator volgt overerving, module-exports en de selectie van Telnet inclusief verbindingsmethoden. Remote vraagt een server en heeft geen vaste set. Telnet en Dialogs vereisen afzonderlijk aantoonbare telnetlib en tkinter. BuiltIn blijft zichtbaar zonder voorstel.

De Python-proef controleert twee interpreters, een versiewissel, onleesbare JSON, verplichte initialisatie, ontbrekende omgeving en herstel zonder projectbestanden aan te maken. De marker bleef afwezig. De CLI en de grafiek delen de analyse. De historische meetset met expliciete bronnen blijft vast. Resterend risico is een wijziging binnen dezelfde versie vóór aankomst van het bestandsevent.

## Pakketproef 0.11.0

Bron 9e97c624cf2f08fa8a44d465b318468797e9f790. Start via C:\Users\Mark Henneman\RobotClaude-Test\0.11.0-9e97c62\Start.cmd. Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. SHA-256 na installatie met demo.ps1.

~~~
212128E1B4508BA48B9E7CA02F876B64426024146419949B3E19FE26F286BFCC  RobotClaude-0.11.0.vsix
ABDCE106F50E29385122B5B9A55FA64654ED9088475B26DB4629DF8AEBCF782C  robotframework_robotclaude-0.11.0-py3-none-any.whl
6DC5C9BB8752D75915E4A2B2D113271A9AE0582F8A40303B29AAA1B6F5728461  runtime-0.11.0.zip
~~~

Verify slaagde met 51 Python-tests, 42 unit-tests en 36 hosttests. De geïnstalleerde VSIX slaagde voor 35 hosttests en de status zonder RobotCode. Start.cmd opende de demo twee keer met een normale afsluiting. Vier demo-acties met Undo OK, dry-run geslaagd en CLI zonder bevindingen. Tijden in ms volgens de [prestatieproef](performance.md). De routes tonen p95 voor resource en library.

| Project | Start | Fix R | Fix L | Aanvullen R | Aanvullen L | Diff | Controle | MiB samen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| small | 7464 | 15 | 21.8 | 17.2 | 27.4 | 128 | 400.7 | 276 |
| large | 9051 | 25.8 | 26 | 24.3 | 21.6 | 126.3 | 560.9 | 286 |
