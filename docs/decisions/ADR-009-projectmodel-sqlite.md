# ADR 009 · Projectmodel in SQLite

**Gekozen op 2 januari 2027 voor [Insights](../roadmap/insights.md#sqlite-en-excel).** De productimplementatie staat nog open. [ADR 007](ADR-007-python-product.md) blijft gelden.

## Vraag

Hoe kan een ontwikkelaar het volledige statische projectmodel na het sluiten van VS Code onderzoeken en de keywordcatalogus combineren met aanroepen, imports en bronlocaties?

## Keuze

Bewaar per project het volledige model van de laatst geïndexeerde, opgeslagen bronnen in `.rfinsights/insights.db`. De Python-kern beheert de database. De Robot-bestanden blijven leidend. De database moet opnieuw op te bouwen zijn. Bewaar de schemaversie, bronrevisies en de herkomst van librarygegevens zodat een lezer de actualiteit kan beoordelen.

Verbind tabellen met [foreign keys](https://www.sqlite.org/foreignkeys.html). Schakel handhaving op elke schrijfverbinding vóór de eerste transactie in met `PRAGMA foreign_keys = ON`. Leg een onopgeloste aanroep vast met de reden en zonder verzonnen doel. Houd bij meerdere mogelijke doelen de kandidaten apart.

Gebruik [SQL-views](https://www.sqlite.org/lang_createview.html) met benoemde kolommen als leesinterface. De catalogus wordt `v_keyword_catalog` op de opgeslagen definities en bronnen. Python bepaalt welke import in het actieve bestand bruikbaar is. Houd onopgeslagen buffers tijdelijk in de editorsessie. Behoud lokale Libdoc-JSON als invoer en de bestaande JSON-uitvoer van de CLI.

## Alternatieven en gevolgen

Het huidige geheugenmodel vervalt bij afsluiten. Een losse JSON-export is bruikbaar voor uitwisseling, maar vraagt van iedere lezer dat die de relaties zelf samenstelt. Een afzonderlijk bijgehouden catalogustabel kan afwijken van de definities. Een view laat dezelfde gegevens vanuit verschillende vragen onderzoeken.

De database kan broncode en argumentwaarden bevatten. Behandel haar als projectinhoud. Automatische opschoning van bronwaarden valt buiten de eerste versie. Bestaande afspraken over expliciete schrijfacties, alleen-lezen controles en gegevensoverdracht blijven gelden.

Toets bij implementatie herbouw, gelijktijdig lezen, een onderbroken update en schemawijzigingen. Vergelijk de volledige en incrementele analyse met de huidige CLI en importtests. Een snelheidswinst is nog niet aangetoond.

## Eerste proef

Op 2 januari 2027 slaagde dezelfde proef in `.venv` en `dist/runtime` met Python 3.13.17 en SQLite 3.50.4. In een lege geheugendatabase verwees een keyword naar een bron. De view toonde de gewijzigde naam direct, een verwijzing naar een ontbrekende bron gaf `SQLITE_CONSTRAINT_FOREIGNKEY` en `PRAGMA foreign_key_check` gaf geen rijen. Opslag op schijf en externe analysetools zijn hiermee nog niet getest.
