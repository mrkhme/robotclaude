# Insights | Subroadmap

[Hoofdroadmap](../../roadmap.md) · [Projectmodel](#projectmodel) · [Libraries](#libraries-en-catalogus) · [SQLite](#sqlite-en-excel) · [Diagrammen](#weergaven) · [Viewer](#een-webinterface) · [AI en Copilot](#ai-en-copilot)

**Nu in verkenning.** Kan één Python-model een test verklaren van bronregel tot libraryaanroep, zonder het project uit te voeren? Gebruik eerst de [workshop](#eerste-proef). De bestaande [importgraaf](../user/dependencies.md) is getest in 0.20.0. De overige weergaven en de nieuwe viewer zijn plannen.

## Volgorde

Lees de eerste kolom van boven naar beneden. De laatste kolom verwijst naar de oorspronkelijke ideeën. De volgorde na de eerste proef is een voorstel.

| Volgorde | Onderdeel | Hoe toetsen we dit? | Items |
| --- | --- | --- | --- |
| 1 | [Projectmodel](#projectmodel) en gerichte tests | Reconstrueer bronnen, verklaar aanroepen en importkeuzes en leid een extra graaf af uit bestaande relaties. Leg vast hoe versiegegevens en bevindingen bij de juiste projectrevisie horen. | 28, 28f, 28g, 29 |
| 2 | Actualiteit, CLI en [SQLite](#sqlite-en-excel) | Vergelijk een gerichte update met een volledige analyse. Controleer de CLI, editor en catalogusview op dezelfde invoer en toets de scheiding tussen projecten. | 28a–28e, 13 |
| 3 | Dependencies en Call Graph | Verklaar het verschil tussen een geïmporteerde bron en een aangeroepen keyword. | 11a, 24 |
| 4 | Test Flow | Volg één testcase in volgorde, met uitklapbare stappen en mogelijke paden. | 10 |
| 5 | [Eén webinterface](#een-webinterface) | Open dezelfde analyse in de browser en naast een Robot-bestand in VS Code. | 23, 23a–23f |
| 6 | Data Flow | Volg argumenten, toewijzingen, retourwaarden en testdata. | 15, 26 |
| 7 | Application Landscape | Toon vanuit de bron welke systemen een test kan benaderen en wat onzeker blijft. | 27 |
| 8 | [Aanvullende bevindingen](#aanvullende-bevindingen) | Koppel bestaande meldingen en duplicaten aan de betreffende stappen. | 14, 18 |
| 9 | [Copilot via MCP](#ai-en-copilot) | Laat Copilot op verzoek projectgegevens en voorbeelden opvragen. | 30, 30a |
| 10 | Language Model API | Onderzoek een expliciete Quick Fix voor naamgevingsadvies. | 30a |

## Projectmodel

Begin met de [bestaande Python-kern](../decisions/ADR-007-python-product.md). Vergelijk vooraf met de publieke editorfuncties en optionele CLI-onderdelen van RobotCode. Onderzoek eerst welke gegevens al beschikbaar zijn.

**Stand van de verkenning.** Het [logische ERD](../research/projectmodel-erd.md) werkt de [inventarisatie](../research/projectmodel.md) uit in acht deelmodellen. Beoordeel eerst de doelkeuze per suite, het bewaren van revisies en de grenzen tussen broncode, analyse en uitvoering. De fysieke tabellen en migratie staan nog open.

| Wat bewaren we? | Waarom? |
| --- | --- |
| Bestand, revisie, syntax, commentaar, opmaak, BOM en regeleinden | Reconstrueer de bron byte voor byte en navigeer naar de juiste regel en kolom. |
| Suites, testcases, resources, libraries, imports en keyworddefinities | Onderscheid gelijknamige bronnen en verklaar waar een definitie bereikbaar is. |
| Elke aanroep met eigen locatie, volgorde, argumenten, toewijzingen en mogelijke doelen | Een keyword kan op twee plaatsen staan. Bewaar een aanroep in een lus één keer, ook als de lus duizenden waarden kan verwerken. |
| Setup, teardown, blokken, voorwaarden, lussen en terugkeer uit een keyword | Behoud volgorde en vertakkingen bij uitklappen. Markeer recursie zonder eindeloos uit te klappen. |
| Variabelen, bereik, herkomst, gebruik en verwijzingen naar testdata | Volg gegevens zonder grote bestanden of gevoelige waarden standaard in te lezen. |
| Bevindingen met herkomst en revisie | Laat zien wat uit de bron volgt en wat onzeker of verouderd is. |

**Open ontwerpvraag.** Welke gegevens houden we naast SQLite in het geheugen voor de live viewer? Indexeer eerst definities en gebruik. Bereken bij een wijziging alleen de getroffen delen opnieuw. Meet koude start, geheugen en vertraging bij typen. Voer geen projectcode uit en laad geen onderzochte libraries.

### Libraries en catalogus

**Item 28c.** Neem de publieke Robot-interface van een library mee, ongeacht of die lokaal is geschreven of via pip of uv uit een publieke of private bron is geïnstalleerd. Werk met de gekozen lokale omgeving. Contact met een pakketregister en toegang tot een private repository zijn hiervoor niet nodig.

- Onderscheid pakketnaam en versie, Python-module of bestand, Robot-import en eventuele alias. Bewaar per import de bronlocatie en koppel aan de beschikbare keyworddefinities. Eén module kan met verschillende aliassen of argumenten worden gebruikt.
- Hergebruik de [catalogus](../user/configuration.md#gedeelde-catalogus-vanaf-080). De [huidige detectie](../../python/src/robotclaude/automatic.py) leest onder Windows onder meer passende `*.libdoc.json` in `.dist-info`. Een expliciete lokale Libdoc kan de interface ook beschrijven. Een geïnstalleerd pakket bewijst op zichzelf niet welke keywords het aanbiedt.
- Maak een import zonder bruikbare metadata zichtbaar met de reden. Onderscheid een bekend keyword, een bereikbare import en een veilig importvoorstel. Test ook verplichte constructorargumenten, een gewijzigde pakketversie en een dynamische library.

**Grens van de analyse.** Stop bij de publieke Robot-interface van de library. Onderzoek bij onvoldoende metadata later of statisch leesbare Python-definities keywordnamen, argumenten en locaties kunnen aanvullen. Het volgen van interne Python-aanroepen naar bijvoorbeeld databases of API’s valt buiten scope.

### SQLite en Excel

**Item 28d · [besluit over SQLite](../decisions/ADR-009-projectmodel-sqlite.md).** Bewaar het volledige statische projectmodel permanent in SQLite. Koppel tabellen met foreign keys. Maak de bestaande catalogus beschikbaar als `v_keyword_catalog`. Controleer in DB Browser for SQLite of je na het sluiten van Insights vanuit een keyword de bron, aanroepplaatsen en betrokken testcases kunt vinden.

```text
.rfinsights/
    insights.db
    graphs/
    exports/
```

**Item 28e · meerdere projecten in één database.** Neem projectidentiteit vanaf het eerste schema mee. Indexeer twee lokale projecten met hetzelfde resourcepad en dezelfde keywordnaam. Controleer dat beide definities apart vindbaar zijn, importvoorstellen binnen het actieve project blijven en een herindexering van één project het andere intact laat.

**Item 28g · voorbereid op organisatiebrede analyse.** Neem in het ER-diagram de relaties op tussen project, revisie, Python-omgeving, pakketversie, library-import en aanroepplaats. Leg vast hoe een extern analyserapport en zijn bevindingen aan dezelfde revisie gekoppeld kunnen worden. Zie de [ontwerpkeuzes en proef met RobotCode](../research/projectmodel.md#organisatiebrede-analyse). De invoer van rapporten en de viewer volgen later.

### Latere uitbreidingen

| Item | Onderwerp | Eerste proef |
| --- | --- | --- |
| 31 | CSV- en Excel-export | Exporteer een gekozen SQL-view naar CSV of XLSX. Vergelijk de rijen met SQLite. Toon per testcase de gebruikte librarykeywords en vindplaatsen, ook via geneste user keywords. Onderzoek ook vernieuwen vanuit Excel via Power Query en ODBC. |
| 32 | Eén of meer Git-repositories analyseren | Onderzoek analyse op verzoek vanaf een Git-URL en gekozen revisie. Vergelijk projecten op keywordgebruik en libraryversies. Behoud repository, commit en bronpad per resultaat. Houd gelijknamige definities uit verschillende projecten uit elkaar. Voer geen opgehaalde projectcode uit. |
| 33 | [Keywords vergelijken tussen projecten](#keywords-vergelijken-tussen-projecten) | Vind kandidaten voor standaardisatie binnen een organisatie. Lever de vergelijking eerst via de Python-CLI en daarna in de Insights Viewer van VS Code. |
| 34 | [Librarygebruik en versies](#organisatiebrede-grafen) | Toon voor geselecteerde projecten welke libraryversies voorkomen, waar versies uiteenlopen en hoeveel projecten, importregels en statische aanroepplaatsen erbij horen. |
| 35 | [RobotCode-bevindingen per project](#organisatiebrede-grafen) | Lees aangeleverde analyserapporten in SQLite in. Vergelijk onder meer mogelijk ongebruikte keywords en toon de dekking van de analyse. |
| 36 | [Optionele testresultaten](../research/projectmodel-erd.md#8-testresultaten) | Onderzoek later hoe uitvoeringen uit `output.xml` aan een bronrevisie gekoppeld kunnen worden. Bewaar herhalingen apart en laat bij onvoldoende bewijs de bronkoppeling leeg. |

#### Organisatiebrede grafen

Begin met een selectie van lokale projecten uit één database. Maak de resultaten eerst opvraagbaar via de Python-CLI en daarna in de gedeelde viewer. De analyse vereist geen toegang tot Git-repositories.

- **Librarygebruik.** Toon projecten, libraries en versies als knopen. Kies wat de verbindingen tellen. Groepeer op library om versieverschillen te zien en klik door naar de import of aanroep. Toon onbekende versies apart. Houd geïnstalleerd, geïmporteerd en aangeroepen uit elkaar.
- **Codekwaliteit.** Groepeer bevindingen per project en regelcode. Toon bijvoorbeeld hoeveel van de onderzochte keyworddefinities RobotCode als mogelijk ongebruikt meldt. Toon alleen een percentage bij een bekende, vergelijkbare noemer. Laat vanuit een melding de definitie zien. Markeer ontbrekende, gedeeltelijke en verouderde analyses afzonderlijk.

Deze statische vergelijkingen staan los van een algemeen rapportagedashboard en van testuitvoeringen. Overview en Execution Flow blijven geparkeerd.

#### Keywords vergelijken tussen projecten

Kies twee of meer geïndexeerde projecten. Begin met lokale projecten zodat de vergelijking onafhankelijk van Git-toegang werkt. Onderscheid drie gevallen.

- **Zelfde naam, andere stappen.** Toon verschillen die bij standaardisatie tot ander gedrag kunnen leiden.
- **Andere naam, vergelijkbare stappen.** Toon kandidaten voor een gemeenschappelijk keyword. Hergebruik de duplicaatdetectie uit item 14.
- **Gedeelde definitie.** Toon hergebruik van dezelfde library of resource apart van gekopieerde code.

Toon in VS Code de definities naast elkaar met project, revisie, bronlocatie, argumenten en aanroepende tests. Laat gebruikers naar de bron springen en zelf beoordelen of samenvoegen zinvol is. Vergelijk op dezelfde projectselectie de uitkomsten met de CLI.

### Eerste proef

Volg [Normalize Order](../../examples/workshop/tests/shop/orders.robot) via [Place Order](../../examples/workshop/resources/shop/orders.resource) naar [Check Order Number](../../examples/workshop/resources/common/checks.resource). Hieronder staat het verwachte normale pad, afgeleid uit de bron.

```mermaid
flowchart TD
    A([Normalize Order]) --> B
    subgraph place["Place Order"]
        B["String.Convert To Upper Case"] --> C["Check Order Number"]
        C --> D["BuiltIn.Should Start With"]
        D --> E["RETURN"]
    end
    E --> F["BuiltIn.Should Be Equal"]
```

- **Gecontroleerd met de parser van Robot Framework 7.5.1.** `Check Order Number` staat in `checks.resource` op regel 2. De aanroepen staan in `orders.resource` op regel 9 en in `orders.robot` op regel 10. De parser geeft ook de precieze kolom van elk keyword. Er is geen test uitgevoerd.
- **Aanroepen.** Koppel beide aanroepplaatsen aan dezelfde definitie. Alleen de route via `Place Order` hoort bij `Normalize Order`. De andere aanroep hoort bij `Check Existing Order`.
- **Gegevens.** Volg `ord-101` naar `${code}`, de lokale `${number}`, de retourwaarde en de gelijknamige variabele van de testcase. Houd de bereiken apart. `ORD-101` is de verwachte waarde in de test. Een geslaagde vergelijking vereist uitvoeringsbewijs.
- **Vervolgproef.** Voeg afzonderlijke voorbeelden toe voor een vertakking, herhaalde aanroepen, setup, teardown en een dynamisch doel. Behoud bekende stappen en verklaar waar de analyse stopt.

**Eerste reconstructieproef.** Robot Framework 7.5.1 gaf met de parser en `model.save()` in het geheugen 11 van 18 Robot-bestanden uit `examples/` byte voor byte terug. Bij zeven veranderden de regeleinden. Met apart bewaarde regeleinden en BOM kwamen alle 18 overeen. Maak hiervan een herhaalbare regressietest en breid de voorbeelden uit.

### Gerichte regressietests

Importherstel blijft in CLI en extensie. Leg vanaf het eerste model per wijziging vast welke tests ook afhankelijke functies afdekken.

| Wijziging | Gerichte controle tijdens ontwikkeling |
| --- | --- |
| Opmaak en parser | Reconstructie, bronlocaties en ongewijzigde tekst buiten een bewerking. |
| Keywordherkenning of importregels | Call Graph, importvoorstellen, bronkeuze en Undo. |
| Gewijzigde resource of editorbuffer | Vergelijk gerichte en volledige analyse. Verwerp verouderde antwoorden en vergelijk CLI en editor bij gelijke invoer. |
| Alleen weergave | Test bediening, navigatie en behoud van scope en zoom. |

Vergelijk de selectie bij afronding met de volledige verificatie. Behoud volledige controles vóór vrijgave. Beslis later over automatische testselectie.

<a name="zes-weergaven"></a>

## Weergaven

**Item 28f · uitbreidbare grafen.** De vijf weergaven hieronder zijn het vertrekpunt. Bewaar de onderliggende feiten en bronlocaties één keer. Laat Python de beschikbare weergaven en hun opties beschrijven voor CLI en viewer. Toets met [gedeelde keywords tussen tests](../research/projectmodel.md#proef-met-een-extra-graaf) dat een extra graaf op bestaande gegevens geen nieuwe parser of databasemigratie vereist. Nieuwe brongegevens kunnen wel een uitbreiding van het schema vragen.

| Weergave | Startpunt en vraag | Wat betekenen de verbindingen? |
| --- | --- | --- |
| **Dependencies** | Project, map, suite of resource. Wat importeert dit bestand? | Directe imports tussen bestanden of gegroepeerde mappen. Optionele keywordlabels, importdiepte, cycli en ontbrekende bronnen. |
| **Call Graph** | Testcase of keyword. Wie roept wie aan? | Aanroepen tussen tests en keyworddefinities tot aan BuiltIn en andere libraries. Gedeelde definities blijven herkenbaar. Volg ook terug naar betrokken tests. |
| **Test Flow** | Eén testcase. Welke paden zijn mogelijk? | Volgorde van stappen, setup, teardown, vertakkingen en lussen. Klap een user keyword ter plekke uit. Toon herhaalde aanroepen op hun eigen plek in de flow. |
| **Data Flow** | Variabele, argument, retourwaarde of testbestand. Waar komt een waarde vandaan en waar wordt ze gebruikt? | Volg toewijzingen en doorgifte tussen scopes. Onderscheid SQL, CSV, JSON, XML en andere bestanden van imports. Markeer ontbrekende en dynamische paden. |
| **Application Landscape** | Suite, testcase of omgeving. Welke systemen komen in beeld? | Koppel teststappen aan websites, API’s en databases. Twee bezochte systemen bewijzen geen onderlinge koppeling. Markeer aannames en dynamische adressen. Benader geen systemen en toon geen geheimen of verbindingsgegevens. |

Bij een `FOR`-lus bewaren we de iteratievariabele, de invoer en de stappen in het blok. Toon de teruggaande pijl en de uitgang zonder de teksten ‘Volgende bestelling’ en ‘Gereed’. De richting van de pijlen en de positie van de stappen tonen het verloop.

**Geparkeerd · Execution Flow.** Het ERD voorziet een optionele koppeling met testresultaten. Inlezen van `output.xml`, visualisatie van uitvoeringen en rapportage blijven buiten de eerste implementatie.

## Een webinterface

**Gekozen richting.** Eén gedeelde webinterface voor browser en VS Code. Laad React Flow pas bij het openen van de viewer. Behoud Mermaid als MMD- en Markdown-export uit dezelfde Python-analyse. Meet pakketgrootte, laadtijd, geheugen en interactie bij grote diagrammen. Importacties mogen de viewer niet laden.

- **Browser (23f).** Onderzoek een lokale opdracht zoals `robotclaude serve-insights`. Toets lokale toegang en het stoppen van de server. Onderzoek daarnaast een zelfstandig interactief HTML-rapport zonder server (23), met animaties, filters voor mappen en resources en instelbaar detailniveau.
- **VS Code.** Open een zelfstandig tabblad naast de bron. Vergelijk het openen van de lokale pagina met een Webview die dezelfde interface via het bestaande Python-proces voedt. Controleer onopgeslagen buffers, open bestanden, actief bestand en publieke diagnoses.
- **Bediening.** Kies weergave, scope en diepte. Behoud zoom, positie en uitgeklapte stappen bij live updates. Een editorwissel verandert de gekozen scope niet. Klik op een bestand, testcase, import, keyword of meldingsicoon om naar de juiste bronlocatie te gaan.
- **Export.** Plan de overgang van `.graphs` naar `.rfinsights/graphs/` voor diagrammen en gebruik `.rfinsights/exports/` voor tabellen. Respecteer expliciet ingestelde uitvoermappen.

## Aanvullende bevindingen

Hergebruik controles van RobotCode en Robocop. Gebruik [jscpd](https://jscpd.dev/) voor duplicaten en vergelijk vindplaatsen en argumenten over bestanden heen. Onderzoek filters, bronlocaties en actualiteit van bevindingen uit items 13–17. Houd gevoelige waarden buiten beeld. Zie ook de [overige ideeën](ideeen.md#beveiliging-en-afhankelijkheden).

**Overview (18a) blijft geparkeerd.** De eerste viewer richt zich op projectstructuur en testverloop. Een aparte startpagina, aantallen en testrapportage vallen daarbuiten.

## AI en Copilot

1. **Eerst MCP.** Onderzoek alleen-lezen toegang vanuit Copilot tot afgebakende Python-resultaten. Laat AI mogelijke conventies afleiden uit voorbeelden en uitzonderingen. Laat de gebruiker die bevestigen voordat ze dienen als basis voor advies over namen, testtitels, kortere tests en herstructurering.
2. **Daarna de Language Model API.** Onderzoek een [Quick Fix](https://code.visualstudio.com/api/references/vscode-api#CodeAction) bij een afwijkende naam. Toon de actie lokaal. Vraag pas na expliciete keuze en toestemming een [modelvoorstel](https://code.visualstudio.com/api/extension-guides/ai/language-model) op. Toon het verschil en laat de gebruiker beslissen. Houd rekening met geweigerde toegang of een ontbrekend model.
3. **Optioneel semantisch zoeken (30b).** Vergelijk de kwaliteit van voorbeelden voor naamgeving en hergebruik met zoeken op tekst en relaties. Beoordeel pas daarna of een vectordatabase nodig is.

Houd Python zelfstandig bruikbaar zonder AI. Dit staat los van [proef 06](../../openspec/changes/suggest-keywords-with-ai/proposal.md) voor het rangschikken van bestaande keywords. Modelgebruik, kosten, gegevensdeling en bevoegdheid om wijzigingen toe te passen vragen aparte besluiten.
