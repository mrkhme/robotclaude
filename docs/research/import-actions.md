# Directe importacties

Opnieuw vergeleken met [RobotCode 2.9.0](robotcode-overlap.md) en de [proef met externe namen](external-keywords.md). De editor levert zichtbare namen en diagnoses. De optionele analyze- en Robocop-proeven vonden geen opruimactie op de importregels. De basis-CLI levert geen externe suggesties. Daarom beperken we de uitbreiding tot expliciete importacties en ontbrekende bronnen.

Met session.resource in resources/n1 en een oud pad in demo.robot gaf 0.14.0 ook op ../indirect.resource een melding over een mogelijke onbekende gebruiker. De oorzaak was een projectbrede vlag voor elke ontbrekende resource. De kern onderscheidt nu vaste paden en verborgen dynamische imports. Een echte aanroep in een bekende tak onderdrukt de melding op die gebruikte import. De ontbrekende onderliggende bron blijft zichtbaar. Een argument met dezelfde tekst bewijst geen gebruik.

De hostproef wisselt de volgorde van twee resources bij herhaald opslaan en Undo met een tweede uitzondering voor Collections. De eerste proef met een gewijzigde bron vóór direct verwijderen liet zien dat het oude commando terecht verviel. De proef wacht nu op een nieuw analyseresultaat voordat ze opnieuw kiest.

Expliciete aanvulling uit een offline referentie voegt de Library-regel toe. Installatie en compatibiliteit blijven de verantwoordelijkheid van de gebruiker. Fix All en Quick Fix blijven bij lokaal bevestigde gegevens. De proef meet Fix All tot de daadwerkelijke bewerking, met dezelfde grens van 250 ms.

De oorspronkelijke tests voor diepe paden en conversie gebruikten dezelfde bestandsnaam. De eerste heeft nu een eigen bestand. De typetest wacht na het schrijven van de testinstellingen even op de bestandsevents. De afzonderlijke conversiepreview en de volledige verificatie zijn geslaagd. Bij het verhogen van de versie is ook de lockfile-vermelding van retry hersteld naar 0.12.0, gelijk aan de reeds vastgelegde tarball.

## Pakketproef 0.15.0

Bron 4a3a3d0580de954522c7c7d6726c2913ea7d8fc8. Start via C:\Users\Mark Henneman\RobotClaude-Test\0.15.0-4a3a3d0\Start.cmd. Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. SHA-256 na installatie met demo.ps1.

~~~
38002E29492AFCD89BEE47D295D2618B6619659FEA14850B48FBE5380D934BF9  RobotClaude-0.15.0.vsix
3486C5DC524A3841B3538F14FD1A8FAA72F3F66CE1DEBC8D63C4520C296455CA  robotframework_robotclaude-0.15.0-py3-none-any.whl
A66435BA5FFB14E4A48C5173BC9EDAF460945B917E557112D753717CE5135805  runtime-0.15.0.zip
~~~

Verify slaagde met 60 Python-tests, 43 unittests en 46 hosttests. De geïnstalleerde VSIX slaagde voor 45 hosttests plus status zonder RobotCode. De prefix Append To heeft meerdere geldige kandidaten. De herstartproef gebruikt Append To L om Collections eenduidig te kiezen. Start.cmd opende de demo twee keer met een normale afsluiting. Vier demo-acties met Undo OK, dry-run geslaagd en CLI zonder bevindingen. Tijden in ms volgens de [prestatieproef](performance.md). De routes tonen p95 voor resource en library.

| Project | Start | Fix R | Fix L | Aanvullen R | Aanvullen L | Fix All | Controle | MiB samen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| small | 4713 | 4 | 13 | 10.1 | 7.9 | 12.1 | 381.6 | 288 |
| large | 5763 | 10.4 | 8.8 | 8.3 | 13.2 | 52.5 | 451.8 | 301 |
