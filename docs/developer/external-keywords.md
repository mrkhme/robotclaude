# Externe referenties reproduceren

Werk in de repo na setup. [De bronlijst](../../scripts/references.py) bevat de vastgezette bestandsnamen en SHA-256-waarden. Download de drie bijbehorende wheels via de links in [het verslag](../research/external-keywords.md) naar .tools. Installeer ze niet.

Voer `.venv/Scripts/python.exe -I scripts/references.py` uit en controleer git diff robotclaude. De generator leest alleen de syntaxboom van expliciet gedecoreerde keywordmethoden, inclusief statische naamsoverschrijvingen. Hij bewaart de licentietekst per distributie. Controleer bij een bewuste update opnieuw versie, licentie en tellingen vóór wijziging van de onafhankelijke hashes in references.py.

Voer npm run verify uit. Controleer de [kerntests](../../python_tests/test_references.py) en de proef Referenties in [de host](../../test/host/catalog.cjs). Deze controleert in een geïsoleerde map de drie gewone routes en de ongewijzigde suite. Vergelijk ook de hashes van package-lock.json, requirements.lock, de bestanden onder examples/demo en de METADATA-bestanden uit .venv/Lib/site-packages/*.dist-info vóór en na de hostrun.
