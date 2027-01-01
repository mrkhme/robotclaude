# Van bron naar import
De [hostproef](../research/robotcode-compatibility.md) onderbouwt de eigen index. Per projectmap loopt de verwerking als volgt.

1. `python/src/robotclaude/domain.py` inventariseert de echte projectmap en controleert koppelingen. Onopgeslagen tekst gaat vóór schijf. De editor meldt bronwijzigingen en verwerpt achterhaalde antwoorden.
2. Statische resourceparser of gevalideerde Libdoc 4 → bron met pad of modulenaam. [Ververs de metadata](fixtures.md) na een upgrade.
3. Doeltekst → importgraaf → zichtbare namen. De zoekfunctie sluit eigen, private, directe en indirecte namen uit. Een terugpad, conflict, onbekende afhankelijkheid of keten dieper dan 512 blokkeert de betreffende bron. De catalogus toont redenen. Controleer session.resource → indirect.resource, aliassen en cycli met npm run test:python.
4. Vergelijk zonder hoofdletters, spaties en underscores. Sorteer exacte treffers voor prefixen, daarna naam, soort en pad. Bewaar bron-ID, spelling en revisie.

Zie [metingen](../research/catalog.md) voor het verschil tussen opbouw en herhaald zoeken.

## Quick Fix
De adapter vergelijkt RobotCode-bron, code en bereik met de actuele statische cel. Per exacte bron bewaart de actie URI, documentversie, regel, naam, kandidaat-ID, revisie en generatie. De opdracht vraagt alles opnieuw op en controleert de actieve editor en schrijfbaarheid. Een geweigerde editorbewerking wordt niet herhaald. De pure planner geeft één invoegpositie en tekst terug. Hij respecteert BOM, kopcommentaar, regeleinden en importvervolgregels. De editor slaat niets automatisch op.

## Procesgrens vanaf 0.8.0

Het wheel uit python/pyproject.toml levert CLI en server. De CLI gebruikt Project.check voor importcontrole, Project.convert voor conversie en Project.request voor de overige functies. De VSIX uit vscode/package.json gebruikt dezelfde kern. De gedeelde proeven staan in integration-tests/. De editor gebruikt per vertrouwde lokale map één proces met dezelfde wheelversie. [Runtimebeheer](../../vscode/src/runtime.ts) controleert de manifesthashes vóór het starten. De startmap is de eigen installatie. De geïsoleerde interpreter draait met -I -B -m robotclaude.server en een beperkt omgevingsblok. Het zoekpad bevat de standaardbibliotheek, het wheel en de runtimemap. Er is geen socket.

[Proces](../../vscode/src/process.ts) en [server](../../python/src/robotclaude/server.py) wisselen per regel één JSON-object uit via stdin en stdout. De eerste regel van de server bevat protocol 1, version, id en revision 0. Elk verzoek bevat protocol, oplopend id, revision van de map, method, root en excluded. Een antwoord herhaalt protocol, id en revision en voegt result toe. Geen procesmeldingen op stdout. Maximaal 16 MiB per regel, 32 open aanvragen en 10 seconden per antwoord. Bij fout stopt de sessie. Het volgende verzoek start opnieuw met alle benodigde buffers.

De [adapter](../../vscode/src/bridge.ts) stuurt alleen gewijzigde buffers als relatief pad naar tekst, null bij terugkeer naar schijf en changed voor gewijzigde paden. Expliciete libraries overschrijven TOML. Een token of revisiewissel annuleert de verwerking van het antwoord in de editor. Een al verzonden vraag mag in Python aflopen om de volgorde van bufferwijzigingen te behouden. Sluiten en map- of configuratiewissels ruimen processen op. Posities en offsets tellen UTF-16-eenheden, regels vanaf nul. Controleer vóór toepassen opnieuw doel, versie en bron. Het proces schrijft nooit naar het document.
