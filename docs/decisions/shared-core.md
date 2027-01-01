# ADR 005 · Gedeelde lokale analyse

[ADR 007](ADR-007-python-product.md) breidt dit besluit uit met verplichte zelfstandige CLI-toegang tot alle functionele mogelijkheden.

Besluit voor 0.8.0 op Windows x64. [ADR 001](ADR-001-desktop.md) blijft gelden voor de desktoptest. De ontwikkelomgeving dient voor de bouw. Een gebruiker kiest expliciet een gecontroleerd lokaal runtimepakket in eigen extensieopslag. Starten vanuit de projectomgeving zou projectcode en wisselende versies binnenhalen. Een interpreter in de VSIX vergroot iedere update en doorbreekt de pakketcontrole.

De [bronkeuze van ADR 002](ADR-002-bronnen.md) blijft gelden zolang de [RobotCode-proef](../research/robotcode-compatibility.md) onvoldoende dekking toont. Verplaats de aanvullende index naar één Python-proces per vertrouwde map. Gebruik hetzelfde wheel rechtstreeks voor CI. Twee implementaties vragen dubbele regressiecontrole. Een proces per toetsaanslag herhaalt de opstartkosten. Daar staat bij een blijvend proces geheugen per map en beheer van wijzigingen, versies en herstel tegenover.

De desktop houdt de selectie, diagnosecontrole, diff en Undo uit [ADR 003](ADR-003-importcontrole.md) en [ADR 004](ADR-004-fix-all.md). Het bekende risico van een laat bestandsevent blijft gelden. Bij overlap, afwijkende tekst of overschreden meetgrenzen blijft de vorige combinatie leidend. Herstel het hele 0.7.0-profiel. Koppel nooit een andere kernversie aan de extensie. Zie [proeven](../research/shared-core.md).

## Resourcevalidatie vanaf 0.10.0

Gebruik het vastgezette Robot Framework-wheel ook in de geïsoleerde runtime. Een extensiefilter mist geldige resources en alleen een kopregelcontrole zou ongeldige secties doorlaten. Valideer in resourcecontext op een tekststroom, zonder library-import. Bewaar per project alleen de laatste classificatie per bron en inhoudshash. De parser kost opstarttijd en het archief wordt groter. Bij wijzigingen vervalt de index, ongewijzigde classificaties blijven beschikbaar.

## Bereik van RobotCode 2.9.0

Behoud de publieke editorproviders voor zichtbare namen. De [matrix](../research/keyword-discovery.md) geeft geen garantie voor een actuele volledige index of niet-geïmporteerde libraries. Interne RPC is versiegevoelig en kan code laden. Beperk aanvulling tot ontbrekende importinformatie uit de vertrouwde parser en gecontroleerde metadata, zonder afhankelijkheid van editorcaches.

## Automatische catalogus vanaf 0.11.0

Kies voor de standaardset een reproduceerbare tabel uit de vaste distributie. Dynamisch opvragen kan code starten. Een blijvende schijfcache vraagt eigen herstel en integriteitscontrole. Bewaar de geïnstalleerde metadata daarom alleen in het geïsoleerde proces per vertrouwde map, met de omgeving en pakketversies als sleutel. Lees de lijst van distributies opnieuw bij aanvragen. Een nieuwe omgeving of versie vervangt de set. De editor bewaakt metadata en trekt bij verversen de lopende keuzes in. De CLI begint iedere keer leeg. Dit kost extra lokale bestandscontroles en beperkt de automatische dekking tot statisch beschreven bronnen.

## Externe referenties vanaf 0.13.0

Zoek uitsluitend op verzoek in de drie gecontroleerde referentiebestanden. Een online register vereist netwerktoegang en kan lokale beschikbaarheid niet bewijzen. Bewaar de resultaten buiten de importindex. Onderscheid pakketversie, herkomst en lokale keywordgegevens. Bij een ongeldige hash vervalt alleen de betreffende lijst. Dit houdt de editor offline en vereist periodiek een bewuste versiecontrole.
