# Padherstel testen

Draai na setup npm run wheel, npm run test:python, npm run runtime en npm run build. Voer daarna `npm run test:integration -- --grep Padherstel` uit met de geïsoleerde host op de voorgrond. Vergelijk de REPAIR-regels met [de diagnosemeting](../research/resource-repair.md). De [fixture](../../integration-tests/host/repair.cjs) maakt in een tijdelijke kopie een suite en een resource met CRLF en commentaar. De test selecteert met het toetsenbord twee deelbronnen plus String en slaat een tweede onbekend pad over. De eerste diff verloopt door een onopgeslagen bronwijziging. De tweede wordt bevestigd en ongedaan gemaakt.

De [kerntests](../../python/tests/test_repair.py) gebruiken dezelfde meldingsbereiken en controleren ook gelijke dekking, indirecte herkomst, een herhaalde naam, nul treffers, cycli, conflicten en variabelen.
