# Gezamenlijk herstel testen

Voer na `npm ci`, `npm run setup` en `npm run doctor` vanuit de projectmap `npm run test:preview` uit. Laat het geïsoleerde VS Code-venster op de voorgrond. De proef bundelt alleen de preview voor de testhost. De tijdelijke suite staat in een nieuwe kopie van de demo.

Controleer de ene geslaagde Preview-test tegen de [verwachte tekst en uitkomsten](../research/fix-all.md). De test bedient de statusbalkopdrachten rechtstreeks en controleert beide kanten van de diff.

## Beslisregels

Draai `npm run test:unit -- batch catalog missing plan search`. Controleer de tests voor Reset Account met Log In As Customer in test/unit/batch.test.ts. De analyse groepeert exacte cellen op genormaliseerde naam en bewaart alle regelnummers. Ze toetst elke gekozen bron inclusief indirecte definities aan de oorspronkelijke aanroepen en geweigerde keuzes. Bij admin.resource valt auth.resource af. Bij auth.resource volstaat één regel voor beide aanroepen. Start Session dekt Check Connection ook bij omgekeerde aanroepvolgorde. De test vergelijkt de volledige tekst inclusief commentaar en regeleinden.

## Editor en pakket

Voer `npm run build` en `npm run test:integration -- --grep "Fix All"` uit. De tests gebruiken de geregistreerde codeactie, opdracht en menugegevens uit het geladen manifest. Controleer de zichtbare ingangen handmatig met de [demostappen](../user/auto-import.md#fix-all-missing-imports). Verwacht dezelfde twee extra regels en herstel met één Undo, ook met de importcontrole aan. De gedeeltelijke proef houdt twee onbekende namen over. De resourceproef selecteert auth.resource via de tweede Quick Pick-optie. Na verwijdering van een bron en verwerking van het bestandsevent moet bevestigen mislukken.

Volg voor 0.7.0 de [pakketprocedure](releasing.md) met een nieuw profiel en de nieuw gebouwde VSIX. Controleer de [beslissing over de preview](../decisions/ADR-004-fix-all.md).
