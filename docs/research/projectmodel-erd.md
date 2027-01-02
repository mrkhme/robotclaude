# Insights | ERD van het projectmodel

[Hoofdroadmap](../../roadmap.md) · [Subroadmap](../roadmap/insights.md#projectmodel) · [Onderzoek](projectmodel.md) · [ADR 009](../decisions/ADR-009-projectmodel-sqlite.md)

**Logisch ontwerp 0.1 · 2 januari 2027 · ter bespreking.** Het statische model werkt zonder analyserapporten en zonder testresultaten. De laatste twee deelmodellen tonen hoe we die later kunnen toevoegen. Er is nog geen productdatabase gemigreerd.

[1 Bronnen](#1-bronnen) · [2 Definities](#2-definities) · [3 Imports](#3-imports) · [4 Testverloop](#4-testverloop) · [5 Doelkeuze](#5-doelkeuze) · [6 Gegevens](#6-gegevens) · [7 Analyses](#7-analyses) · [8 Testresultaten](#8-testresultaten) · [Toetsing](#toetsing)

## Overzicht

Een **snapshot** beschrijft de opgeslagen bronrevisie van één project met de bijbehorende omgeving en instellingen. Selecteer deze combinatie om de catalogus en de grafen te vergelijken. Een volgende indexering kan een nieuw snapshot opleveren. Een testrun kan later verwijzen naar het snapshot waarop de tests draaiden.

```mermaid
erDiagram
    projects ||--o{ snapshots : bevat
    snapshots ||--o{ files : omvat
    snapshots ||--o{ suites : ordent
    snapshots ||--o{ libraries : kent
    files ||--o{ imports : declareert
    files |o--o{ definitions : beschrijft
    libraries |o--o{ definitions : publiceert
    definitions |o--o{ steps : bevat
    steps ||--o| calls : specificeert
    calls ||--o{ resolutions : heeft
    suites ||--o{ resolutions : bepaalt
    projects ||--o{ analysis_runs : verzamelt
    snapshots |o--o{ analysis_runs : onderbouwt
    projects ||--o{ test_runs : verzamelt
    snapshots |o--o{ test_runs : koppelt
```

### Sleutels en leeswijzer

- Een dubbele streep betekent precies één, een cirkel met streep nul of één, een cirkel met een vork nul of meer. Lees bijvoorbeeld `calls ||--o{ resolutions` als één aanroepplaats met nul of meer beoordelingen.
- De tekeningen tonen de lokale sleutels en belangrijkste velden. `PK` is een primaire sleutel, `FK` een verwijzing. De herhaalde contextkolommen zijn in de deeltekeningen weggelaten. Een tabelnaam heeft overal dezelfde betekenis.
- Een statische rij krijgt de sleutel `(project_id, snapshot_id, lokaal_id)`. Een verwijzing naar een andere statische rij gebruikt **alle drie** de delen. Zo kan een aanroep geen definitie uit een ander project of een andere revisie krijgen. Voor koppeltabellen vervangt een unieke combinatie de lokale ID.
- Analyserapporten en testresultaten hebben elk hun eigen sleutel onder een project. Een optionele bronkoppeling vereist hetzelfde project en exact het snapshot van het rapport of de run. Bij een onbekende revisie blijven de bronverwijzingen leeg.
- Alle relaties gaan van gegevens naar betekenis. Posities in een diagram, kleuren, filters en uitgeklapte stappen horen bij de viewer. De secties hieronder zijn delen van één ERD.

## 1 Bronnen

```mermaid
erDiagram
    projects ||--o{ snapshots : bevat
    snapshots ||--o{ files : omvat
    files ||--o{ spans : lokaliseert
    snapshots ||--o{ suites : omvat
    suites |o--o{ suites : groepeert
    files |o--o| suites : beschrijft
    projects {
        int project_id PK
        text name
        text source_root
        int active_snapshot_id FK
    }
    snapshots {
        int snapshot_id PK
        text source_digest
        text git_commit
        text python_version
        text robot_version
        text interpreter
        text environment_digest
        text config_digest
        text indexed_at
        text state
    }
    files {
        int file_id PK
        text relative_path
        text kind
        text content_digest
        blob source_bytes
        text parse_status
    }
    spans {
        int span_id PK
        int file_id FK
        int start_byte
        int end_byte
    }
    suites {
        int suite_id PK
        int parent_suite_id FK
        int file_id FK
        text name
        text relative_path
    }
```

- Een project kan nul of één actief snapshot hebben. Publiceer een nieuwe index pas na een geslaagde transactie. Een Git-commit is optioneel en dekt lokale wijzigingen niet af. Leg Python- en RF-versie en de gekozen interpreter bij de omgevingsgegevens vast.
- Een mapsuite kan zonder bestand bestaan of aan `__init__.robot` gekoppeld zijn. Een bladsuite verwijst naar het suitebestand. Het relatieve pad is uniek per snapshot. Mappen voor de importgraaf zijn uit paden af te leiden.
- Bewaar de originele bytes van geïndexeerde Robot-bronnen voor exact herstel, inclusief BOM, regeleinden en omliggende Markdown. Een bereik is halfopen in de originele bytes. Reken in de client om naar UTF-16-posities. Een niet-opgeslagen buffer krijgt alleen tijdelijk een eigen revisie.
- Dit is een logisch snapshot. De fysieke uitwerking mag onveranderde inhoud delen. Bewaar geen kopie van alle externe testdata. Houd de schemaversie bij op databaseniveau.

## 2 Definities

```mermaid
erDiagram
    files |o--o{ definitions : bevat
    libraries |o--o{ definitions : levert
    suites |o--o{ definitions : groepeert
    definitions ||--o{ parameters : accepteert
    definitions |o--o{ settings : heeft
    files |o--o{ settings : declareert
    definitions {
        int definition_id PK
        int file_id FK
        int library_id FK
        int suite_id FK
        int span_id FK
        text kind
        text name
        text normalized_name
        text visibility
    }
    parameters {
        int parameter_id PK
        int definition_id FK
        int ordinal
        text name
        text kind
        text default_expr
    }
    settings {
        int setting_id PK
        int file_id FK
        int definition_id FK
        int span_id FK
        text kind
        int ordinal
        text value
    }
```

Een definitie komt uit precies één bestand **of** één library. `kind` onderscheidt testcase, task, user keyword en librarykeyword. Tests en tasks horen bij een suite. Een resourcekeyword kan vanuit veel suites bereikbaar zijn. Een gedeelde naam is geen gedeelde identiteit.

Elke instelling hoort bij één bestand of definitie. Bewaar documentatie, tags, metadata, time-outs, templates, setups en teardowns in bronvolgorde. Houd herhaalde waarden afzonderlijk opvraagbaar. Afgeleide instellingen zoals toepasselijke testtags worden per context bepaald. Bewaar de geschreven naam naast de zoekvorm.

## 3 Imports

```mermaid
erDiagram
    snapshots ||--o{ packages : registreert
    packages |o--o{ libraries : levert
    files ||--o{ imports : declareert
    imports ||--o{ import_targets : bereikt
    libraries |o--o{ import_targets : library
    files |o--o{ import_targets : bestand
    packages {
        int package_id PK
        text distribution
        text version
        text version_kind
        text evidence
    }
    libraries {
        int library_id PK
        int package_id FK
        text module
        text interface_source
        text metadata_status
    }
    imports {
        int import_id PK
        int file_id FK
        int span_id FK
        text kind
        text raw_target
        text alias
        text arguments
        text status
    }
    import_targets {
        int target_id PK
        int import_id FK
        int suite_id FK
        int file_id FK
        int library_id FK
        text status
        text reason
    }
```

Een importplaats kan per suite een ander doel hebben. Een kandidaat verwijst naar één bestand of library. Bij een onbekend pad blijft de import zichtbaar. Een context zonder oplossing kan een statusrij zonder doel krijgen. Bewaar ook de argumenten en alias per import. Twee instanties van dezelfde module kunnen verschillen.

Houd een gedeclareerde versie-eis, vergrendelde versie en aangetroffen installatie apart. Een lokaal bestand of BuiltIn vereist geen geïnstalleerd extern pakket. Een publiek keyword uit de catalogus is niet automatisch geïmporteerd of bruikbaar. De bestaande [catalogusregels](../user/configuration.md#gedeelde-catalogus-vanaf-080) blijven leidend.

## 4 Testverloop

```mermaid
erDiagram
    definitions |o--o{ steps : bevat
    settings |o--o{ steps : initieert
    steps |o--o{ steps : omvat
    steps ||--o| calls : specificeert
    calls ||--o{ arguments : ontvangt
    steps {
        int step_id PK
        int definition_id FK
        int setting_id FK
        int parent_step_id FK
        int span_id FK
        int ordinal
        text kind
        text expression
    }
    calls {
        int call_id PK
        int step_id FK
        int template_setting_id FK
        text written_name
        text role
    }
    arguments {
        int argument_id PK
        int call_id FK
        int span_id FK
        int ordinal
        text name
        text expression
    }
```

Elke stap heeft één eigenaar, een definitie of een instelling. Een onderliggende stap heeft bovendien één bovenliggende stap van dezelfde eigenaar. De volgorde is uniek binnen de groep van directe kinderen. De boom van bronstappen heeft geen cycli. Recursie kan wel voorkomen in de aanroepgraaf.

- Geef `GROUP`, `FOR`, `WHILE`, `IF`, `TRY`, hun takken en de afzonderlijke instructies elk hun plaats in de boom. Behoud voorwaarden en lusinvoer. Leid mogelijke vervolgstappen af met aandacht voor `RETURN`, `BREAK`, `CONTINUE` en `FINALLY`.
- Een aanroep heeft precies één bronstap. Gebruik de rol voor gewone, setup-, teardown- en templateaanroepen. Een templaterij kan verwijzen naar de instelling die de keywordnaam bevat.
- Een lus met duizend waarden blijft één lus. De viewer tekent het terugpad en de uitgang zonder extra tekstlabels. De mogelijke volgorde volgt uit de structuur. De werkelijke uitvoering hoort bij [deel 8](#8-testresultaten).

## 5 Doelkeuze

```mermaid
erDiagram
    calls ||--o{ resolutions : krijgt
    suites ||--o{ resolutions : begrenst
    resolutions ||--o{ candidates : vergelijkt
    definitions ||--o{ candidates : doel
    candidates ||--o{ route_hops : verklaart
    import_targets ||--o{ route_hops : volgt
    resolutions {
        int resolution_id PK
        int call_id FK
        int suite_id FK
        text status
        text reason
    }
    candidates {
        int candidate_id PK
        int resolution_id FK
        int definition_id FK
        int instance_target_id FK
        bool selected
    }
    route_hops {
        int candidate_id PK, FK
        int route_no PK
        int ordinal PK
        int target_id FK
    }
```

Bewaar per combinatie van aanroepplaats en suite één beoordeling. Alleen een eenduidige oplossing heeft precies één gekozen kandidaat. Een dubbelzinnige aanroep heeft meerdere kandidaten en geen keuze. Bij een onbekende of dynamische naam kan de lijst leeg zijn. Een losse resource mag nog zonder suitecontext zijn geïndexeerd.

Een importketen is het bewijs voor bereikbaarheid. Meerdere routes naar één definitie in dezelfde instantie leveren één kandidaat met meerdere routes op. Lokale definities en BuiltIn kunnen zonder importpad bereikbaar zijn. Koppel bij een alias de concrete importinstantie. Begrens bij cycli het zoeken per pad.

**Voorbeeld.** Eén regel in `Common.resource` roept `Open Session` aan. Bewaar die regel één keer. Als de analyse voor suite A één bereikbaar doel en voor suite B twee mogelijke doelen oplevert, toont de graaf voor A één bevestigde verbinding en voor B de onzekerheid. Een keuze in A mag B niet beïnvloeden. De [geheugenproef](#toetsing) toetst de opslag van deze uitkomsten.

## 6 Gegevens

```mermaid
erDiagram
    spans ||--o{ variable_sites : lokaliseert
    steps |o--o{ variable_sites : gebruikt
    variable_sites ||--o{ data_links : oorsprong
    variable_sites ||--o{ data_links : bestemming
    steps ||--o{ references_to_assets : verwijst
    assets ||--o{ references_to_assets : doel
    variable_sites {
        int site_id PK
        int span_id FK
        int step_id FK
        int parameter_id FK
        int argument_id FK
        text name
        text role
        text scope
    }
    data_links {
        int link_id PK
        int from_site_id FK
        int to_site_id FK
        int resolution_id FK
        text status
        text reason
    }
    assets {
        int asset_id PK
        text kind
        text identifier
        text environment
    }
    references_to_assets {
        int reference_id PK
        int step_id FK
        int asset_id FK
        int span_id FK
        text evidence
        text status
    }
```

Een variabele kan op verschillende plaatsen worden gedeclareerd, geschreven, gelezen of teruggegeven. Behoud per plaats het bereik, de rol en de bronpositie. Verbind argumenten en parameters via de beoordeling van de aanroep. Zo blijven twee aanroepen van hetzelfde keyword met verschillende waarden te onderscheiden.

In [Normalize Order](../../examples/workshop/tests/shop/orders.robot#L6) en [Place Order](../../examples/workshop/resources/shop/orders.resource#L8) heten twee variabelen `${number}`. De retourwaarde verbindt hun afzonderlijke bereiken. Alleen de naam vergelijken zou ze onterecht samenvoegen.

Een asset is bijvoorbeeld een SQL-bestand, dataset, webapplicatie, API of database. Bewaar bij een dynamisch doel de onbekende status en bronplaats. Een gedeeld testpad is geen bewijs voor een koppeling tussen systemen. De analyse maakt geen verbinding met deze systemen.

## 7 Analyses

**Latere uitbreiding voor statische bevindingen.** Een RobotCode-analyse kan plaatsvinden zonder dat een testcase draait.

```mermaid
erDiagram
    projects ||--o{ analysis_runs : beheert
    snapshots |o--o{ analysis_runs : koppelt
    analysis_runs ||--o{ findings : meldt
    findings ||--o{ finding_locations : heeft
    spans |o--o{ finding_locations : lokaliseert
    analysis_runs {
        int analysis_id PK
        int project_id FK
        int snapshot_id FK
        text tool
        text tool_version
        text options
        text scope
        text report_digest
        text coverage
        text analyzed_at
    }
    findings {
        int finding_id PK
        int analysis_id FK
        text code
        text severity
        text message
    }
    finding_locations {
        int location_id PK
        int finding_id FK
        int span_id FK
        int definition_id FK
        text reported_location
    }
```

Bewaar een ontvangen rapport ook bij nul meldingen. Behoud bij een onbekende revisie de gemelde locaties zonder ze te koppelen aan actuele code. Tel voor een vergelijking alleen passende rapporten en tel eenzelfde rapport voor dezelfde invoer eenmaal. Zie [de proef met RobotCode](projectmodel.md#organisatiebrede-analyse).

## 8 Testresultaten

**Optioneel voor later.** Reserveer nu de identiteit van project, snapshot, definitie en stap. Voeg onderstaande tabellen pas toe wanneer we resultaten willen inlezen. De statische tabellen verwijzen nergens naar een uitvoering.

```mermaid
erDiagram
    projects ||--o{ test_runs : beheert
    snapshots |o--o{ test_runs : koppelt
    test_runs ||--o{ result_nodes : bevat
    result_nodes |o--o{ result_nodes : omvat
    definitions |o--o{ result_nodes : herkent
    steps |o--o{ result_nodes : herhaalt
    test_runs {
        int run_id PK
        int project_id FK
        int snapshot_id FK
        text source_ref
        text source_digest
        text reported_environment
        text started_at
        text status
        text match_status
    }
    result_nodes {
        int result_id PK
        int run_id FK
        int snapshot_id FK
        int parent_result_id FK
        int ordinal
        text kind
        text reported_name
        text status
        int duration_us
        int definition_id FK
        int step_id FK
        text match_status
    }
```

- Eén project kan zonder runs bestaan. Eén snapshot kan veel runs hebben, ook herhalingen in verschillende uitvoeringsomgevingen. Bewaar de gemelde omgeving los van de omgeving waarmee de bron is geïndexeerd.
- Eén resultaatboom per run kan suites, tests, tasks, setup, teardown, keywords, takken en iteraties bevatten. De bovenliggende rij hoort bij dezelfde run. Bewaar bij ontbrekende details alleen de beschikbare niveaus. Onbekende duur blijft leeg.
- Eén statische stap kan nul of duizenden resultaatregels hebben. Leg uitvoeringsstatus en duur bij de afzonderlijke gebeurtenissen vast. Hetzelfde keyword kan in één run zowel slagen als falen.
- Koppel een resultaat uitsluitend bij voldoende bewijs. Een naam of regelnummer alleen is onvoldoende. Zonder bevestigde revisie blijven snapshot en bronkoppelingen leeg. Laat een behouden run bij opschoning van historische snapshots nooit stilzwijgend naar nieuwere code wijzen.
- Dwing de koppeling af met een verplichte verwijzing naar de run binnen het project en, bij een bronkoppeling, een tweede verwijzing inclusief snapshot. Een stap of definitie vereist dan een ingevuld snapshot. Verwijs voor het bovenliggende resultaat met de combinatie van project, run en resultaat-ID.
- Het inlezen van `output.xml`, bewaartermijnen, bestandsomvang en de weergave van werkelijke paden blijven aparte ontwerpkeuzes. Er is geen testrapport nodig om de vijf statische grafen op te bouwen.

## Toetsing

### Welke gegevens gebruikt een graaf?

| Vraag | Route door het model |
| --- | --- |
| Welke imports heeft een suite? | `files → imports → import_targets → files / libraries` |
| Welke keywords worden aangeroepen? | `definitions → steps → calls → resolutions → candidates → definitions` |
| Welke testpaden zijn mogelijk? | Geordende `steps`, takken, instellingen en gekozen doelen binnen de suite. |
| Waar komt een waarde vandaan? | `variable_sites → data_links → variable_sites` met argumenten en retourwaarden. |
| Welke systemen komen in beeld? | `steps → references_to_assets → assets`, met herkomst en zekerheid. |
| Welke tests delen keywords? | Snij de bereikbare gekozen definities van twee tests binnen hetzelfde snapshot. Zie de [extra graaf](projectmodel.md#proef-met-een-extra-graaf). |
| Waar wijken libraryversies af? | Vergelijk per geselecteerd project de pakketgegevens, imports en unieke aanroepplaatsen van de actieve snapshots. |
| Wat gebeurde er werkelijk? | Pas later via `test_runs → result_nodes`, desgewenst met een bevestigde koppeling naar de bron. |

De catalogusview `v_keyword_catalog` toont definities met project, snapshot, bestand of library en pakketversie. Gebruik voor actuele vragen het actieve snapshot. De Python-kern bepaalt of een import in een specifieke context bruikbaar is.

### Geheugenproeven

Op 2 januari 2027 zijn twee kleine delen van dit ontwerp afzonderlijk in SQLite 3.50.4 getoetst met fictieve gegevens.

| Proef | Uitkomst |
| --- | --- |
| Eén aanroep in drie suitecontexten | A had één geselecteerde kandidaat via twee routes, B twee kandidaten zonder keuze en C geen kandidaat. De tweede route in A verdubbelde de telling niet. |
| Eén bronstap met herhaalde uitvoering | De eerste run bevatte een geslaagde en een mislukte uitvoering, de tweede nog één geslaagde. De drie gebeurtenissen verwezen naar dezelfde bronstap. |
| Onbekende of verkeerde herkomst | Een derde run zonder snapshot kon een resultaat zonder bron bewaren. Vijf ongeldige combinaties zijn geweigerd, waaronder een verkeerde revisie, een ander project en een ouder uit een andere run. De foreign-keycontrole was schoon. |

De invoer is handmatig samengesteld. De proeven testen geen automatische naamresolutie, geen Robot Framework-uitvoering en geen import van resultaatbestanden.

### Voor de fysieke uitwerking

1. Controleer of twee projecten met identieke paden en twee revisies met hergebruikte lokale ID’s van elkaar gescheiden blijven. Test dat een mislukte update het actieve snapshot ongemoeid laat.
2. Speel de workshop en het aliasvoorbeeld door met een dubbelzinnig doel, een onbekend pad, twee routes naar dezelfde definitie en een cyclus. Controleer afzonderlijk de setup, teardown en templatecontext.
3. Herhaal de geheugenproeven tegen het volledige schema zodra de betreffende uitbreidingen worden gebouwd. Toets dan ook herindexering, verwijdering en het opnieuw importeren van hetzelfde rapport.
4. Kies na metingen de fysieke tabellen, indexen en bewaartermijn voor snapshots. Werk dan de migratie en gelijkwaardigheid met bestaande CLI-uitvoer uit. Dit ERD bevat geen uitvoerbaar databaseschema.
