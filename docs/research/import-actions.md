# Directe importacties

Opnieuw vergeleken met [RobotCode 2.9.0](robotcode-overlap.md) en de [proef met externe namen](external-keywords.md). De editor levert zichtbare namen en diagnoses. De optionele analyze- en Robocop-proeven vonden geen opruimactie op de importregels. De basis-CLI levert geen externe suggesties. Daarom beperken we de uitbreiding tot expliciete importacties en ontbrekende bronnen.

Met session.resource in resources/n1 en een oud pad in demo.robot gaf 0.14.0 ook op ../indirect.resource een melding over een mogelijke onbekende gebruiker. De oorzaak was een projectbrede vlag voor elke ontbrekende resource. De kern onderscheidt nu vaste paden en verborgen dynamische imports. Een echte aanroep in een bekende tak onderdrukt de melding op die gebruikte import. De ontbrekende onderliggende bron blijft zichtbaar. Een argument met dezelfde tekst bewijst geen gebruik.

De hostproef wisselt de volgorde van twee resources bij herhaald opslaan en Undo met een tweede uitzondering voor Collections. De eerste proef met een gewijzigde bron vóór direct verwijderen liet zien dat het oude commando terecht verviel. De proef wacht nu op een nieuw analyseresultaat voordat ze opnieuw kiest.

Expliciete aanvulling uit een offline referentie voegt de Library-regel toe. Installatie en compatibiliteit blijven de verantwoordelijkheid van de gebruiker. Fix All en Quick Fix blijven bij lokaal bevestigde gegevens. De proef meet Fix All tot de daadwerkelijke bewerking, met dezelfde grens van 250 ms.

De oorspronkelijke tests voor diepe paden en conversie gebruikten dezelfde bestandsnaam. De eerste heeft nu een eigen bestand. De typetest wacht na het schrijven van de testinstellingen even op de bestandsevents. De afzonderlijke conversiepreview en de volledige verificatie zijn geslaagd. Bij het verhogen van de versie is ook de lockfile-vermelding van retry hersteld naar 0.12.0, gelijk aan de reeds vastgelegde tarball.
