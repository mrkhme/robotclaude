# Van bron naar import
De [hostproef](../research/robotcode-compatibility.md) onderbouwt de eigen index. Per projectmap loopt de verwerking als volgt.

1. workspace.findFiles → canonieke padcontrole → open buffer of schijf. De index houdt per bestand de laatste revisie aan. Bij events vervangt hij de betrokken bron. Tijdens verwerking worden geen kandidaten uitgegeven.
2. Statische resourceparser of gevalideerde Libdoc 4 → bron met pad of modulenaam. [Ververs de metadata](fixtures.md) na een upgrade.
3. Doeltekst → importgraaf → zichtbare namen. De zoekfunctie sluit eigen, private, directe en indirecte namen uit. Een terugpad, conflict, onbekende afhankelijkheid of keten dieper dan 512 blokkeert de betreffende bron. De catalogus toont redenen. Controleer session.resource → indirect.resource, aliassen en cycli met npm run test:unit -- search.test.ts.
4. Vergelijk zonder hoofdletters, spaties en underscores. Sorteer exacte treffers voor prefixen, daarna naam, soort en pad. Bewaar bron-ID, spelling en revisie.

Zie [metingen](../research/catalog.md) voor het verschil tussen opbouw en herhaald zoeken.

## Quick Fix
De adapter vergelijkt RobotCode-bron, code en bereik met de actuele statische cel. Per exacte bron bewaart de actie URI, documentversie, regel, naam, kandidaat-ID, revisie en generatie. De opdracht vraagt alles opnieuw op en controleert de actieve editor en schrijfbaarheid. Een geweigerde editorbewerking wordt niet herhaald. De pure planner geeft één invoegpositie en tekst terug. Hij respecteert BOM, kopcommentaar, regeleinden en importvervolgregels. De editor slaat niets automatisch op.
