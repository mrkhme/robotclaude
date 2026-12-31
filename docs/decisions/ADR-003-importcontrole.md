# ADR 003 · Optionele importcontrole

Aanvaard op 31 december 2026. Zie de [Robot-proef](../research/import-usage.md).

De lokale catalogus uit [ADR 002](ADR-002-bronnen.md) beantwoordt welke namen zichtbaar zijn. Gebruik vereist ook de omgekeerde vraag welke suites van een resource afhangen. Alleen het actieve bestand doorzoeken mist indirect gebruik. Uitvoeren van projectcode zou neveneffecten kunnen veroorzaken.

Kies daarom een aparte lokale analyse op verzoek en na wijzigingen wanneer de instelling aanstaat. Neem alle bereikbare namen en consumenten mee. Mogelijke treffers mogen een melding onderdrukken. Blokkeer de verwijderactie bij onzekerheid en controleer de invoer opnieuw na bevestiging. Buiten de projectmap en bij library-initialisatie blijft menselijk oordeel nodig. Een nieuwe scan kost tijd in grote projecten. Standaard blijft deze functie uit.

## Vervolg vanaf 0.8.0

[ADR 005](shared-core.md) deelt de analyse tussen de editor en de expliciet aangeroepen CLI. De standaard uitgeschakelde instelling regelt alleen de editor. De terminal leest opgeslagen bestanden en geeft bevindingen en beperkingen terug zonder verwijderactie. Zie het [CLI-contract](../user/cli.md).

## Aanvulling in 0.14.0

Handmatige verwijdering met preview blijft de standaardroute. Wie per vertrouwde map de controle en een automatisch moment inschakelt, geeft voor dat moment toestemming zonder preview. Altijd opruimen zou een pas toegevoegde import kunnen wissen. Een dialoog bij elke automatische opslag zou het typen onderbreken. Daarom vereist direct opruimen eerder aangetoond gebruik en vervalt een trage opslagactie na één seconde.

Een library kan bijvoorbeeld in de constructor een listener registreren zonder dat de suite een keyword aanroept. Statische analyse ziet die bedoeling niet. Bescherm zulke imports expliciet met de [uitzondering](../user/configuration.md#automatisch-verwijderen) of houd automatische verwijdering uit. De gedeelde kern onderdrukt alleen de gebruiksbevinding voor de aangewezen regel. Bereikbaarheid en ontbrekende bronnen blijven meetellen.

## Wijziging in 0.15.0

De keuze Import verwijderen geeft direct toestemming voor één actuele regel. De tweede dialoog vervalt. Het risico blijft zichtbaar bij de melding en één Undo herstelt de regel. Automatische verwijdering blijft een aparte bewerking om eerdere gebruikersinvoer onafhankelijk te kunnen herstellen.
