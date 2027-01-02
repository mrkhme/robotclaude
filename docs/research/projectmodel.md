# Projectmodel voor uitbreidbare grafen

[Insights](../roadmap/insights.md#projectmodel) · [SQLite-besluit](../decisions/ADR-009-projectmodel-sqlite.md) · 2 januari 2027

**Verkenning van items 28 en 28f.** Een aanroep is een feit uit de bron. Dat twee tests een keyword delen, volgt uit meerdere aanroepen. Bewaar de feiten met hun herkomst en bereken die tweede relatie op verzoek. Zo kan ook een later bedachte graaf de bestaande projectdatabase gebruiken.

## Eerste inventarisatie

De tweede kolom beschrijft wat we willen vastleggen. De derde kolom noemt de relaties voor het ER-diagram. Dit is een logisch ontwerp. De fysieke tabellen en sleutels staan nog open.

| Constructies | Entiteiten en eigenschappen | Relaties |
| --- | --- | --- |
| Project, map, suite, `__init__.robot`, resource, `.robot.md` | Projectidentiteit, bestand, relatief pad, revisie, bestandstype en bronbereik. Bewaar ook opmaak en omliggende tekst voor reconstructie. | Een project bevat bestanden. Een suite kan subsuites hebben. Een bronbereik verwijst naar één bestandsrevisie. |
| Tests, tasks, user keywords | Definitie, soort, naam, documentatie, tags, metadata en time-outs | Een bestand bevat meerdere definities. De sectie onderscheidt tests van tasks. Koppel instellingen aan het niveau waar ze staan. |
| Resource-, library- en variabelenimports | Importplaats, pad of module, alias, argumenten, pakketversie en herkomst | Meerdere imports kunnen dezelfde bron gebruiken. Onderscheid een import van de beschikbare publieke librarykeywords. |
| Stappen, setup, teardown, templates | Aanroepplaats, letterlijke naam, rol, volgorde, argumenten en toewijzingen | Een blok bevat geordende stappen. Een gedeelde setup kan voor meerdere tests gelden. Koppel elke rij met templateargumenten aan de geldende template. |
| Keywordresolutie | Suitecontext, aanroepplaats, kandidaten, status en reden | Per context heeft een aanroep nul, één of meer mogelijke doelen. Een dynamische naam of dubbelzinnige verwijzing blijft zichtbaar. Houd kandidaten apart van bevestigde relaties. |
| `GROUP`, `FOR`, `WHILE`, `IF` en inline `IF`, `TRY` | Blok, bovenliggend blok, tak, voorwaarde, volgorde, iteratievariabelen en invoer | Bewaar vertakkingen, foutafhandeling en `FINALLY`. Leid mogelijke volgende stappen af met aandacht voor `BREAK`, `CONTINUE` en `RETURN`. Een lus heeft één bronblok. |
| Variabelen, `VAR`, parameters, retourwaarden en testdata | Declaratie, bereik, schrijfplaats, leesplaats en bestandsverwijzing | Onderscheid gelijknamige variabelen per bereik. Verbind invoer en resultaat via de aanroepplaats. Houd onbekende waarden en dynamische paden expliciet. |
| Websites, API’s en databases | Mogelijk doel, soort, bewijs, bronlocatie en onzekerheid | Een stap kan naar een systeem verwijzen. Twee doelen in één test bewijzen geen onderlinge verbinding. |
| Externe analyse en bevindingen | Projectrevisie, omgeving, analysetool, versie, instellingen, bereik, tijdstip en volledigheid | Een rapport bevat nul of meer bevindingen. Een bevinding kan meerdere bronlocaties betreffen. Zie [organisatiebrede analyse](#organisatiebrede-analyse). |

## Wat de parser levert

Vier synthetische voorbeelden zijn met Robot Framework 7.5.1 in de projectomgeving uit tekst gelezen, zonder tests of libraries uit te voeren. De parser meldde geen syntaxfouten.

| Invoer | Waarneming |
| --- | --- |
| Suite via `get_model` | Imports, tags, setup, teardown, variabelen, `GROUP`, lussen en sprongen zijn afzonderlijk herkenbaar. `If.orelse` verbindt de alternatieve takken en `Try.next` de vervolgtakken. Een templaterij is `TemplateArguments`. |
| Resource via `get_resource_model` | Argumenten, eigen setup en teardown, `VAR`, inline `IF` en `RETURN` zijn herkenbaar. |
| Suite-initialisatie via `get_init_model` | De parser levert `SuiteSetup` en `SuiteTeardown`. De toepasselijkheid op de suitehiërarchie vraagt aparte analyse. |
| Task via `get_model` | De task verschijnt als `TestCase` binnen een sectie met `TASK HEADER`. Alleen het type van de definitie bewaren zou informatie verliezen. |

## Proef met een extra graaf

**Vraag.** Welke testcases gebruiken dezelfde user-keyworddefinitie, ook via tussenstappen? Laat elke knoop een test zijn. Verbind twee tests als ze dezelfde definitie kunnen bereiken. Toon per verbinding de gedeelde definities en laat de gebruiker beide bronpaden volgen.

| Test | Pad via de broncode |
| --- | --- |
| [Normalize Order](../../examples/workshop/tests/shop/orders.robot#L6) | [Place Order](../../examples/workshop/resources/shop/orders.resource#L6) roept op regel 9 [Check Order Number](../../examples/workshop/resources/common/checks.resource#L2) aan. |
| [Check Existing Order](../../examples/workshop/tests/shop/orders.robot#L10) | Roept dezelfde definitie rechtstreeks aan op regel 10. |

De parser bevestigde de namen en aanroepplaatsen in deze drie bestanden. De koppeling aan de definities is voor de proef handmatig gecontroleerd. In een SQLite-geheugendatabase zijn alleen de twee tests, twee user keywords en drie bijbehorende aanroepen ingevoerd.

1. Start bij elke test en volg met een recursieve query de doeldefinities binnen het project. Ontdubbel op project, test en bereikte definitie zodat cycli stoppen.
2. Combineer verschillende tests die dezelfde definitie bereiken. Tel één gedeelde definitie per testpaar, ook bij meerdere routes. Zoek de bronpaden apart op wanneer de gebruiker de verbinding onderzoekt.
3. De proef gaf precies één paar met `Check Order Number`. Een dubbele aanroep, zelfverwijzing, onbekend doel, gelijknamige tweede definitie en een tweede project met overlappende nummers leverden geen extra paar op.

Dit toetst de afleiding op een kleine selectie. Automatische doelkeuze, meerdere suitecontexten, prestaties en de viewer zijn nog niet getest. Dit voorbeeld is geen zesde opleververplichting.

## Gevolgen voor nieuwe grafen

- **Bestaande gegevens.** Voeg in Python een selectie of query toe. Geef per weergave een vaste naam, geldige startpunten, filters en beschikbare detailniveaus door. Lever knopen en relaties met identiteit, betekenis, bronverwijzingen en onzekerheid. De viewer kiest de vormgeving. Hergebruik bestaande bediening en export waar passend.
- **Nieuwe gegevens.** Een graaf van wijzigingen per Git-commit vereist historie die het huidige projectmodel niet bewaart. Voeg dan gericht gegevens, een migratie en tests toe. Een nieuwe visuele vorm kan ook eigen presentatiecode vragen.
- **Regressie.** Controleer op dezelfde projectrevisie dat een extra weergave bestaande analyses, catalogus en importkeuzes ongemoeid laat. Gebruik alleen bij een expliciete projectvergelijking gegevens uit verschillende projecten.

## Organisatiebrede analyse

**Nu ontwerpen, later implementeren.** Leg voor [items 28g, 34 en 35](../roadmap/insights.md#organisatiebrede-grafen) de volgende relaties vast. De namen van de tabellen zijn nog open.

| Relatie | Betekenis voor de vergelijking |
| --- | --- |
| Project → bronrevisie en gekozen omgeving → pakket met versie | Houd een versie-eis uit een manifest, een vergrendelde versie en een lokaal aangetroffen versie uit elkaar. Leg de herkomst vast. Een wijziging in de omgeving kan de analyse veranderen zonder wijziging in Git. |
| Pakket → librarymodule → import → opgeloste keywordaanroep | Eén pakket kan meerdere modules leveren. Een alias verandert de identiteit van de library niet. Behoud onbekende koppelingen als onzeker. |
| Projectrevisie en omgeving → analyserapport → bevinding → bronlocatie | Bewaar per rapport de tool en versie, relevante opties zoals `--collect-unused`, bereik en status. Bewaar per bevinding bron, regelcode, ernst, tekst en bereik in het bestand. Koppel waar mogelijk aan de definitie in die revisie. |

**Hoe vaak?** Tel per library en versie afzonderlijk de unieke projecten, importplaatsen en aanroepplaatsen. Een gedeelde resource met één aanroep in een lus telt als één aanroepplaats binnen dat project, ook wanneer tien tests haar bereiken. Een onbekend doel draagt niet bij aan een bevestigde telling. Werkelijke uitvoeringsfrequentie vereist andere gegevens.

**Welke analyse telt?** Gebruik per project en tool één passende analyse voor de gekozen revisie, omgeving, opties en bestandsselectie. Een tweede import van hetzelfde rapport mag geen dubbeltelling geven. Zonder passende analyse is het aantal onbekend. Houd ook een geldig rapport zonder meldingen bij. Tel voor `KeywordNotUsed` verschillende gekoppelde definities. Het aantal onderzochte definities moet uit dezelfde bestandsselectie en regels volgen. De samenvatting met alleen bestandsaantallen is daarvoor onvoldoende.

### Proef met twee projecten

Op 2 januari 2027 is RobotCode 2.9.0 met de optionele analyzer op twee geïsoleerde, synthetische projecten beproefd. Elk bevatte één `sample.robot` met de keywords `First` en `Second`, beide met `No Operation`. De testcase in Shop riep alleen `First` aan, die in Finance beide keywords. Gebruik in elk proefproject `robotcode --root . --format json analyze code --collect-unused sample.robot`.

| Project | Waarneming | Resultaat na tweemaal inlezen |
| --- | --- | --- |
| Shop | Exit 2, één waarschuwing `KeywordNotUsed` voor `Second` | 1 |
| Finance | Exit 0, lege `diagnostics` en één onderzocht bestand | 0 |
| Controle zonder rapport | Geen invoer | Onbekend |

De geheugenproef in SQLite koppelde JSON aan handmatig toegekende project- en revisie-ID’s. Na verhoging van de revisie van Shop viel het oude resultaat buiten de selectie. Het rapport bevatte geen bewijs van de bronrevisie. Toets bij implementatie de herkomst en dekking apart. De proef telde meldingen en testte geen productie-import, percentages of viewer.

Hergebruik de bevindingen van RobotCode. Begin met expliciet aangeleverde rapporten omdat de [analyzer projectcode kan laden](robotcode-interfaces.md). Behandel actuele editormeldingen uit [ADR 008](../decisions/ADR-008-diagnose-invoer.md) als afzonderlijke invoer met eigen bereik. Een lege lijst in de editor bewijst geen volledige projectanalyse.

## Hergebruik en vervolg

[graph.py](../../python/src/robotclaude/graph.py) bevat al selectie, bereikbaarheid en cyclusdetectie. [graph_keywords.py](../../python/src/robotclaude/graph_keywords.py) telt aanroepplaatsen per naam voor importlabels. Bij het projectmodel moeten we de individuele plaatsen en hun bovenliggende blok vóór het tellen bewaren. Behoud de bestaande [importgraaf](../../openspec/specs/suite-dependencies/spec.md) en de voorzichtige bewijsregels in [usage.py](../../python/src/robotclaude/usage.py).

De bestaande [RobotCode-vergelijking](project-graph.md) betreft importgrafen. Controleer vóór implementatie ook publieke verwijzingen, aanroephiërarchie en optionele CLI-onderdelen voor de nieuwe vragen. Respecteer de [grens voor uitvoering van projectcode](robotcode-interfaces.md).

**Vervolg.** Het [ERD](projectmodel-erd.md#5-doelkeuze) scheidt bronplaats, suitecontext en doelkeuze. De [eerste proeven](projectmodel-erd.md#toetsing) gebruiken handmatig gekozen kandidaten. Toets automatische resolutie later met aliassen, een onbekende bron en een naamconflict.
