# Diepe import herhalen

Voer na setup vanuit de projectroot npm run test:integration -- --grep "Diepe import" uit. Houd de geïsoleerde host op de voorgrond. De [hostproef](../../integration-tests/host/deep.cjs) maakt de [voorbeeldbestanden](../user/getting-started.md#projectbrede-imports) in een tijdelijke demokopie. Twee extra varianten per aanroeper krijgen een ontbrekende Resource of Library. Vergelijk de zes resultaten met [de meting](../research/project-imports.md). npm run test:python controleert daarnaast de index na een rolwisseling en verplaatsing.
