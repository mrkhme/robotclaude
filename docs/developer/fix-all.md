# Gezamenlijk herstel testen

Voer na `npm ci`, `npm run setup` en `npm run doctor` vanuit de projectmap `npm run test:preview` uit. Laat het geïsoleerde VS Code-venster op de voorgrond. De proef bundelt alleen de preview voor de testhost. De tijdelijke suite staat in een nieuwe kopie van de demo.

Controleer de ene geslaagde Preview-test tegen de [verwachte tekst en uitkomsten](../research/fix-all.md). De test bedient de statusbalkopdrachten rechtstreeks en controleert beide kanten van de diff.
