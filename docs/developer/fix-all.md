# Gezamenlijk herstel testen

Voer na `npm ci`, `npm run setup` en `npm run doctor` vanuit de projectmap `npm run test:preview` uit. Laat het geïsoleerde VS Code-venster op de voorgrond. De proef bundelt alleen de preview voor de testhost. De tijdelijke suite staat in een nieuwe kopie van de demo.

Controleer de ene geslaagde Preview-test tegen de [verwachte tekst en uitkomsten](../research/fix-all.md). De test bedient de statusbalkopdrachten rechtstreeks en controleert beide kanten van de diff.

## Beslisregels

Draai `npm run test:unit -- batch catalog missing plan search`. Controleer de tests voor Reset Account met Log In As Customer in test/unit/batch.test.ts. De analyse groepeert exacte cellen op genormaliseerde naam en bewaart alle regelnummers. Ze toetst elke gekozen bron inclusief indirecte definities aan de oorspronkelijke aanroepen en geweigerde keuzes. Bij admin.resource valt auth.resource af. Bij auth.resource volstaat één regel voor beide aanroepen. Start Session dekt Check Connection ook bij omgekeerde aanroepvolgorde. De test vergelijkt de volledige tekst inclusief commentaar en regeleinden.
