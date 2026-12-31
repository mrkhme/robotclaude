# ADR 003 · Optionele importcontrole

Aanvaard op 31 december 2026. Zie de [Robot-proef](../research/import-usage.md).

De lokale catalogus uit [ADR 002](ADR-002-bronnen.md) beantwoordt welke namen zichtbaar zijn. Gebruik vereist ook de omgekeerde vraag welke suites van een resource afhangen. Alleen het actieve bestand doorzoeken mist indirect gebruik. Uitvoeren van projectcode zou neveneffecten kunnen veroorzaken.

Kies daarom een aparte lokale analyse op verzoek en na wijzigingen wanneer de instelling aanstaat. Neem alle bereikbare namen en consumenten mee. Mogelijke treffers mogen een melding onderdrukken. Blokkeer de verwijderactie bij onzekerheid en controleer de invoer opnieuw na bevestiging. Buiten de projectmap en bij library-initialisatie blijft menselijk oordeel nodig. Een nieuwe scan kost tijd in grote projecten. Standaard blijft deze functie uit.

## Vervolg vanaf 0.8.0

[ADR 005](shared-core.md) deelt de analyse tussen de editor en de expliciet aangeroepen CLI. De standaard uitgeschakelde instelling regelt alleen de editor. De terminal leest opgeslagen bestanden en geeft bevindingen en beperkingen terug zonder verwijderactie. Zie het [CLI-contract](../user/cli.md).
