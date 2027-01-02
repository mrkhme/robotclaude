# ADR 009 · Projectmodel in SQLite

**Gekozen op 2 januari 2027 voor [Insights](../roadmap/insights.md#sqlite-en-excel).** De productimplementatie staat nog open. [ADR 007](ADR-007-python-product.md) blijft gelden.

## Vraag

Hoe kan een ontwikkelaar het volledige statische projectmodel na het sluiten van VS Code onderzoeken en de keywordcatalogus combineren met aanroepen, imports en bronlocaties?

## Keuze

Eén SQLite-database kan vanaf het eerste schema meerdere projecten bevatten. Voor één project blijft `.rfinsights/insights.db` de standaard. Voor een vergelijking binnen een organisatie kan de gebruiker meerdere projecten in één gekozen database laten indexeren. De Python-kern beheert de database. De Robot-bestanden blijven leidend.

Geef elk project een stabiele `project_id` in `projects`. Bewaar per project het volledige model van de laatst geïndexeerde, opgeslagen bronnen, de revisie en de herkomst van librarygegevens. Identificeer bestanden binnen hun project met het relatieve pad. Een gelijke naam, een gelijk pad of dezelfde Git-repository volstaat niet om twee projecten samen te voegen. Een project moet afzonderlijk te vernieuwen of te verwijderen zijn. Houd de schemaversie bij voor de hele database.

Neem `project_id` op in `v_keyword_catalog` en in de relaties tussen projectgebonden gegevens. Beperk importvoorstellen en navigatie standaard tot het actieve project. Vergelijk alleen expliciet gekozen projecten. Een overeenkomst tussen keywords is een bevinding en creëert geen import of aanroep tussen de projecten.

Verbind tabellen met [foreign keys](https://www.sqlite.org/foreignkeys.html). Schakel handhaving op elke schrijfverbinding vóór de eerste transactie in met `PRAGMA foreign_keys = ON`. Leg een onopgeloste aanroep vast met de reden en zonder verzonnen doel. Houd bij meerdere mogelijke doelen de kandidaten apart.

Gebruik [SQL-views](https://www.sqlite.org/lang_createview.html) met benoemde kolommen als leesinterface. De catalogus wordt `v_keyword_catalog` op de opgeslagen definities en bronnen. Python bepaalt welke import in het actieve bestand bruikbaar is. Houd onopgeslagen buffers tijdelijk in de editorsessie. Behoud lokale Libdoc-JSON als invoer en de bestaande JSON-uitvoer van de CLI.

## Alternatieven en gevolgen

Het huidige geheugenmodel vervalt bij afsluiten. Een losse JSON-export is bruikbaar voor uitwisseling, maar vraagt van iedere lezer dat die de relaties zelf samenstelt. Een afzonderlijk bijgehouden catalogustabel kan afwijken van de definities. Een view laat dezelfde gegevens vanuit verschillende vragen onderzoeken.

De database kan broncode en argumentwaarden bevatten. Behandel haar als projectinhoud. Automatische opschoning van bronwaarden valt buiten de eerste versie. Bestaande afspraken over expliciete schrijfacties, alleen-lezen controles en gegevensoverdracht blijven gelden.

Toets bij implementatie herbouw, gelijktijdig lezen, een onderbroken update en schemawijzigingen. Vergelijk de volledige en incrementele analyse met de huidige CLI en importtests. Een snelheidswinst is nog niet aangetoond.

## Eerste proef

Op 2 januari 2027 slaagde dezelfde proef in `.venv` en `dist/runtime` met Python 3.13.17 en SQLite 3.50.4. In een lege geheugendatabase verwees een keyword naar een bron. De view toonde de gewijzigde naam direct, een verwijzing naar een ontbrekende bron gaf `SQLITE_CONSTRAINT_FOREIGNKEY` en `PRAGMA foreign_key_check` gaf geen rijen. Opslag op schijf en externe analysetools zijn hiermee nog niet getest.

Een tweede geheugenproef met SQLite 3.50.4 vond `Log In` in twee projecten met hetzelfde pad `common.resource`. Een samengestelde foreign key op project en keyword weigerde een aanroep naar een doel dat alleen in het andere project bestond. Na verwijdering van de aanroepen en keywords van het eerste project bleven beide keywords van het tweede intact.
