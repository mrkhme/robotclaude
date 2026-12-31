# RobotClaude | Roadmap

**Status** · [Item 12](docs/research/shared-core.md) verbindt editor en CLI in 0.8.0. De pakketproef is geslaagd. 8a/b en 11a–d zijn getest in de lokale versie 0.9.0. Zie [conversie](docs/research/robot-markdown.md) en [diagrammen](docs/research/dependencies.md). 00–05 gereed. [MVP 0.5.1](docs/research/mvp-0.5.1.md) lokaal getest. 06 lokaal onderzocht. [Stopbesluit](docs/research/ai-evaluation.md) vóór echte aanvragen. Alleen de providerproef blijft open binnen 00–06. Na de MVP zijn de importcontrole en [Fix All in 0.7.0](docs/research/fix-all.md) lokaal getest.

## Doel

Een Robot Framework-ontwikkelaar kan een bestaand keyword gebruiken zonder eerst uit te zoeken welk bestand of welke library het levert. RobotClaude vult RobotCode aan. Het laat de ontwikkelaar kiezen welke bron wordt geïmporteerd en wijzigt alleen het actieve document. Alle kernfuncties werken lokaal, zonder model, API-sleutel of account.

### Twee gelijkwaardige routes in de MVP

1. **Na typen of plakken.** Na het kopiëren van een testcase onderstreept RobotCode bijvoorbeeld `Log In As Customer`. Met Ctrl+. kiest de gebruiker `Import Resource · ../resources/auth.resource`. De bestaande aanroep blijft staan. Bij meerdere treffers is elke bron een aparte keuze.
2. **Tijdens typen.** De gebruiker typt `Log In As` in een keywordcel en kiest een suggestie met zichtbaar bronpad. In één bewerking verschijnen de volledige naam en de import. Afbreken verandert niets. Deze route wacht niet op een foutmelding.

Beide routes ondersteunen ook een library uit een lokale catalogus, bijvoorbeeld `Append To List` uit `Collections`. Automatisch betekent voor de MVP dat het accepteren van één actie ook de import regelt. Alleen typen, plakken, opslaan of een diagnose ontvangen verandert de Settings nooit.

## Uitvoeringsvolgorde

**Startopdracht voor één doorlopende sessie**

> Voer alle changes 00 t/m 06 in deze roadmap in volgorde uit volgens AGENTS.md. Hervat bij de eerste open stap. Implementeer, test, documenteer, commit en push per mijlpaal. Synchroniseer en archiveer elke voltooide change en ga direct verder. Lever na 05 een lokaal geteste VSIX met testproject en korte testinstructie op. Bewaar die versie tijdens 06 en respecteer het afzonderlijke besluit over echte modelaanvragen.

**Startpunt voor een nieuwe chat.** Lees eerst [AGENTS.md](AGENTS.md). Volg de nummers hieronder, ook als OpenSpec de changes op wijzigingsdatum toont. Begin bij 00 of hervat de eerste onafgeronde change. Controleer `tasks.md`, bewijs en eventuele blokkades. Een volledig voorstel betekent alleen dat de planning klaar is.

| Stap | OpenSpec-naam | Startvoorwaarde |
| --- | --- | --- |
| 00 | [establish-project-documentation](openspec/changes/archive/2026-12-30-establish-project-documentation/proposal.md) | Eerst de documentatiestructuur, verantwoordelijkheden en controle inrichten |
| 01 | `bootstrap-development-environment` | 00 afgerond |
| 02 | `verify-robotcode-integration` | 01 afgerond |
| 03 | `index-keyword-sources` | 02 afgerond met onderbouwde keuze voor brongegevens |
| 04 | `add-keyword-import-fixes` | 03 afgerond en betrouwbare diagnose bevestigd |
| 05 | `complete-unimported-keywords` | 04 afgerond en gecombineerde bewerking bewezen |
| 06 | `suggest-keywords-with-ai` | Optioneel na de MVP. Eerst lokale vergelijking en apart besluit vóór een echte modelaanvraag |

De MVP wordt na 05 beoordeeld. Bij een blokkade blijft de betreffende stap open. Leg vast welke proef of beslissing nog nodig is. Parallel werk binnen een stap mag als de deeltaken onafhankelijk zijn.

### Bewijs per technische stap

| Nr. | Fase en voorstel | Vereist | Bewijs om verder te gaan |
| --- | --- | --- | --- |
| 01 | [Lokale tooling en skills](openspec/changes/archive/2026-12-30-bootstrap-development-environment/proposal.md) | 00 | Schone installatie, F5, tests en lokaal installeerbare VSIX |
| 02 | [RobotCode-proef](openspec/changes/archive/2026-12-30-verify-robotcode-integration/proposal.md) | 01 | Metingen in een echte host voor diagnostics, symbolen, completion en herstel na import |
| 03 | [Lokale bronnen en importstatus](openspec/changes/archive/2026-12-30-index-keyword-sources/proposal.md) | 02, besluit over brongegevens | Gedeelde index voor resources en expliciet geconfigureerde libraries, met herkomst en conflicten |
| 04 | [Importbewerking en Quick Fix](openspec/changes/archive/2026-12-30-add-keyword-import-fixes/proposal.md) | 03 | Gekopieerde aanroep werkt, bestaande opmaak blijft intact, één Undo herstelt het document |
| 05 | [Aanvullen inclusief import](openspec/changes/archive/2026-12-31-complete-unimported-keywords/proposal.md) | 03 en de importbewerking uit 04 | Selecteren, annuleren en Undo werken naast RobotCode |
| 06 | [Optionele AI-suggesties](openspec/changes/suggest-keywords-with-ai/proposal.md) | Na vrijgave MVP en aparte keuze van model en gegevensbeleid | Alleen op verzoek, aantoonbare meerwaarde boven lokale zoekresultaten, geen autonome edits |

00–02 zijn randvoorwaarden. 03–05 vormen samen de werkende MVP. 06 is een afzonderlijk toekomstvoorstel. Bij archivering verhuist een change naar `openspec/changes/archive/`. Werk daarbij de betreffende koppelingen bij en controleer ook de teruglinks.

## Documentatie bij oplevering

00 legt de basis in Markdown. Iedere volgende change levert de bijbehorende gebruikersstappen in `docs/user/`, ontwikkelinformatie in `docs/developer/` en een gecontroleerd voorbeeld. Bewaar metingen in `docs/research/` en blijvende ontwerpbesluiten met afwegingen in `docs/decisions/`. Houd README en CHANGELOG actueel. Controleer de Definition of Done in AGENTS.md vóór afronding.

## Afbakening van de eerste release

| Gebied | In de MVP | Later of alleen na onderzoek |
| --- | --- | --- |
| Platform | Lokale VS Code Desktop, Windows als eerste testomgeving, samen met RobotCode | Web, SSH, containers en certificering op andere platforms |
| Robot-syntax | Engelstalige secties, spatiegescheiden cellen, gewone statische aanroepen in tests, tasks en user keywords | Pipes, vertaalde secties, templates, BDD-prefixen, embedded arguments, dynamische namen, geneste Run Keyword-aanroepen |
| Bronnen | Lokale `.resource`-bestanden binnen dezelfde workspacefolder, library zonder verplichte constructorargumenten via vooraf gemaakte Libdoc-JSON en expliciete importnaam | Willekeurige Python-omgevingen doorzoeken, dynamische libraries, aliasgeneratie, variabele paden, gedeelde externe mappen |
| Doel | Eén geopend `.robot`- of `.resource`-bestand. Relatief Resource-pad of Library-naam. Settings zo nodig toevoegen | Meerdere bestanden, imports herordenen, verwijderen of bij verplaatsen herschrijven |
| Beslissing | Expliciete bronkeuze, ook bij één treffer. Onzekere importstatus blokkeert onveilige voorstellen | Automatisch bij opslaan of tijdens typen, bulkherstel met preview |
| AI | Projectlokale ontwikkelskills en herbruikbare kandidaatgegevens | AI voor eindgebruikers, providerkeuze, kosten en toestemming |

De librarycatalogus begrenst de eerste versie bewust. Een aanwezige JSON-beschrijving bewijst niet dat de library geïnstalleerd is. Controleer dit in het testproject met de echte interpreter. De extensie installeert zelf geen libraries.

## Besluit na de technische proef

RobotCode 2.9.0 bevat in de lokaal bekeken broncode de diagnose `robotcode / KeywordNotFound`. De [hostproef](docs/research/robotcode-compatibility.md) bevestigde de diagnose. Workspace Symbols miste gesloten definities en verwees na hernoemen nog naar oude paden. Daarom gebruikt de MVP de lokale index. Gebruik publieke interfaces. Geef de voorkeur aan hergebruik als dekking, actualiteit en bronpad aantoonbaar voldoende zijn. Val anders terug op een lokale index. Blokkeer afhankelijke oplevering als de diagnose of de combinatie van twee edits onbetrouwbaar blijkt. Leg dan eerst een alternatief ter beoordeling voor.

## Acceptatie van de MVP

Gebruik een geïsoleerde fixture met één suite, twee resources met een gedeelde naam, een indirect geïmporteerde resource en Collections. Voer de matrix uit met de vastgelegde versies en zonder netwerk na installatie.

| Proef | Verwacht resultaat |
| --- | --- |
| Resource en library × plakken en aanvullen | Alle vier combinaties geven de gekozen import precies één keer. RobotCode meldt voor die aanroep geen ontbrekend keyword meer. Robot Framework dry-run slaagt. |
| Twee gelijknamige bronnen | Bronpad of library is vooraf zichtbaar. Alleen de geselecteerde bron wordt toegevoegd. |
| Bestaand, indirect, onbekend of ongeldig | Geen dubbel importvoorstel, geen verzonnen match, geen beschadiging bij ongeldige syntax |
| Annuleren, verouderde selectie en Undo | Geen gedeeltelijke wijziging. Eén Undo herstelt de oorspronkelijke tekst na acceptatie. |
| Nieuwe Settings, bestaande commentaren en CRLF | Alleen de noodzakelijke tekst verandert. Vergelijk het hele bestand met een verwachte versie. |
| RobotCode ontbreekt of wordt uitgeschakeld | Geen crash, geen automatische wijzigingen, duidelijke uitleg bij expliciet opvragen van de status |
| Privacy en distributie | Geen modelverkeer, geen Python-uitvoering door de toenmalige MVP-extensie, geen ontwikkelskills of testprojecten in de VSIX |

Release vereist groen `npm run verify`, een gecontroleerde VSIX, vastgelegde meetresultaten en bekende beperkingen in de README. Test ook de geïnstalleerde VSIX buiten de ontwikkelmap.

## Na de MVP

| Volgorde | Mogelijkheid | Beslispunt voor een eigen change |
| --- | --- | --- |
| 1 | [Fix All Missing Imports](openspec/changes/archive/2026-12-31-fix-all-missing-imports/proposal.md) voor geplakte suites | Afgerond in [0.7.0](docs/user/auto-import.md#fix-all-missing-imports). Start via Ctrl+., opdrachtenpalet of het submenu RobotClaude. Bij volledige zekerheid direct naar de diff, anders eerst Quick Pick. Bevestig alle imports samen en herstel ze met één Undo. |
| 1b | Optioneel uitgebreid overzicht voor Fix All | Beoordeel na fase 1 of grote suites een apart selectietabblad nodig hebben. Werk in een eigen change filteren, bronkeuzes en behoud van de Quick Pick-selectie uit. |
| 2 | Automatisch bij opslaan of na een typestop | Alleen opt-in. Eerst aantonen dat onvolledige invoer en conflicten nooit tot ongewenste imports leiden. |
| 3 | Uitgebreidere Robot-syntax en librarydetectie | Kies per syntaxvorm fixtures en bepaal welke Python-omgeving en Workspace Trust nodig zijn. Onderzoek het ontdekken en selecteren van veelgebruikte libraries zoals Browser en MQ, eventueel via PyPI. Beoordeel afzonderlijk toestemming, netwerkverkeer en het wijzigen van `pyproject.toml` en de uv-omgeving. |
| 4 | Projectbrede Keyword Explorer en vergelijkbare namen | Vergelijk met RobotCode. Meet eerst lokale tekstmatching. Evalueer daarna voorstel 06. |
| 5 | Importpaden herstellen, afhankelijkheden tonen en imports organiseren | Onderzoek ook het verwijderen van ongebruikte resource- en library-imports per bestand. Vereist betrouwbare afhankelijkheidsgraaf en preview; bewaak indirect gebruik, initialisatie en importvolgorde. |
| 5a | [Ongebruikte imports automatisch verwijderen](openspec/changes/auto-remove-unused-imports/proposal.md) | Voorstel na de importcontrole en item 12. Kies het moment per werkmap en bescherm afzonderlijke imports. |
| 6 | Sneltoets voor Quick Fix | Onderzoek hoe de bestaande VS Code-sneltoets instelbaar blijft en hoe conflicterende toetscombinaties worden uitgelegd. |
| 7 | Imperatieven voor keywordnamen | Onderzoek een configureerbare lijst met suggesties via een sneltoets en een afzonderlijk instelbare melding bij namen die niet aan de conventie voldoen. |
| 8a | [Robot en Markdown wisselen](openspec/changes/archive/2026-12-31-convert-robot-markdown/proposal.md) | Samen met 8b. Eén opdracht voor `.robot` en `.robot.md` met diff, bevestiging en exact herstel. Bewaar handgeschreven Markdown en blokkeer verlies. |
| 8b | [Instelbare presentatie](openspec/changes/archive/2026-12-31-convert-robot-markdown/design.md) | Kies koppen en zichtbaarheid per onderdeel. Verberg bijvoorbeeld Settings via HTML-commentaar. Teststappen en `[Documentation]` blijven Robot-code. |
| 8c | Mappen inclusief submappen converteren | Eigen vervolg na 8a en 8b. Onderzoek selectie via de VS Code Explorer, richting per opdracht, recursie, conflicten, gezamenlijke preview en herstel bij gedeeltelijke fouten. |
| 8d | Editorhulp in `.robot.md` | Eigen vervolg na 8a en 8b. Onderzoek met RobotCode hoe importcontrole, Quick Fix, Fix All en IntelliSense binnen Robot-blokken werken zonder omliggende Markdown te wijzigen. |
| 9 | IntelliSense voor dynamische named arguments | Onderzoek hoe ondersteunde keys van `&{kwargs}` betrouwbaar en contextbewust als `key=` kunnen worden voorgesteld, aanvullend op RobotCode. |
| 10 | Mermaid-stroomdiagram per testcase | Toon elke stap in volgorde en werk geneste user keywords uit tot de concrete aanroepen van BuiltIn en andere libraries. Onderzoek hoe setup, teardown, vertakkingen en lussen zichtbaar blijven. Onderscheid mogelijke paden uit de broncode van werkelijk uitgevoerde stappen uit `output.xml`. |
| 11a | [Mermaid-projectoverzicht](openspec/changes/archive/2026-12-31-map-suite-dependencies/proposal.md) | Toon standaard alle suites en resources van één workspacefolder met hun directe imports. Maak indirecte paden, gedeelde bronnen, cycli en onopgeloste imports herkenbaar. |
| 11b | [Impactanalyse](openspec/changes/archive/2026-12-31-trace-import-impact/proposal.md) | Volg imports in beide richtingen vanuit het actieve bestand, een selectie, een map met submappen of een library. Tel iedere betrokken suite één keer. |
| 11c | [Mogelijk ongebruikte imports en resources](openspec/changes/archive/2026-12-31-highlight-unused-dependencies/proposal.md) | Markeer imports zonder gevonden gebruik en resources zonder bekend pad vanaf een suite afzonderlijk. Maak onzekerheid zichtbaar. |
| 11d | [Interactief diagram en Markdown-export](openspec/changes/archive/2026-12-31-explore-dependency-diagrams/proposal.md) | Open een lokaal VS Code-tabblad met zoom, verschuiven, filters, in- en uitklappen, padmarkering en bronnavigatie. Exporteer de gekozen weergave als Mermaid-Markdown. |
| 12 | [Gedeelde Python-kern voor extensie en CLI](openspec/changes/archive/2026-12-31-share-python-core/proposal.md) | [Implementatie en vergelijking](docs/research/shared-core.md) vóór 8 en 11. [CLI en CI](docs/user/cli.md) gebruiken dezelfde kern als de editor. |

Deze volgorde is voorlopig. Voor mogelijkheid 5 is de [importcontrole](openspec/changes/archive/2026-12-31-inspect-unused-imports/proposal.md) afgerond en [getest](docs/research/import-usage.md). Deze uitbreiding valt buiten de uitvoeringsreeks 00–06. De importcontrole in 0.6.0 staat standaard uit. Zie [configuratie](docs/user/configuration.md#importcontrole-vanaf-060). Andere uitbreidingen krijgen een eigen change zodra gedrag en risico's voldoende duidelijk zijn.

### Uitzonderingen en verwijderen bij importcontrole

**5a · Voorgesteld, nog niet geïmplementeerd.** Met de importcontrole aan bepaalt `robotclaude.unusedImports.autoRemove` wanneer ongebruikte Resource- en Library-regels verdwijnen. Kies `off` (standaard), `immediate` na de laatste aanroep, `onAutoSave` of `onManualSave`. Indirect en onzeker gebruik blijven beschermd.

De commentaarregel `# robotclaude.unusedImports.autoRemove: off` voorkomt verwijdering en meldingen voor uitsluitend de import direct eronder. Automatische bewerkingen vereisen geen bevestiging en zijn samen met één Undo te herstellen. De handmatige actie behoudt de preview. Zie [ontwerp](openspec/changes/auto-remove-unused-imports/design.md) en [taken](openspec/changes/auto-remove-unused-imports/tasks.md).

### Dynamische named arguments

Bij een keyword met `[Arguments]    &{gegevens}` kan statische analyse van bijvoorbeeld `${gegevens}[bsn]`, `${gegevens}[werkgever]` en `${gegevens}[contracturen]` bij de aanroep de suggesties `bsn=`, `werkgever=` en `contracturen=` opleveren. Zo hoeft een tester de implementatie of documentatie niet eerst te raadplegen.

Onderzoek ook dictionary-operaties zoals `Get From Dictionary`, dictionary unpacking en keys die aan onderliggende keywords worden doorgegeven. Bepaal of verplichte en optionele keys, standaardwaarden, datatypes en documentatie betrouwbaar kunnen worden afgeleid of via een optioneel expliciet dictionary-schema kunnen worden opgegeven. Onderzoek argumentvalidatie en waarschuwingen voor onbekende keys alleen waar die betrouwbaar vast te stellen zijn.

### Impactanalyse van suiteafhankelijkheden

11a en 11b vormen samen de eerste versie. Het volledige projectoverzicht is het vertrekpunt. Kies bijvoorbeeld `Common.resource` om te zien welke suites via andere resources van dit bestand afhangen. Een pijl loopt altijd van de importeur naar de geïmporteerde bron. Twee suites die een bron delen, krijgen elk hun eigen importpad. Een import zegt op zichzelf niets over welke keywords tijdens een test zijn uitgevoerd.

11c beoordeelt bereikbaarheid vanuit alle suites, ook als een filter sommige suites verbergt. De markering per import volgt de bestaande [importcontrole](docs/user/configuration.md#importcontrole-vanaf-060). 11d maakt de weergave interactief en exporteerbaar. Alle vier de onderdelen werken lokaal zonder modelverkeer en laten de Robot-bestanden intact.

### Gedeelde kern en testomgeving

**Item 12** · Zie [de zeven fasen van share-python-core](openspec/changes/archive/2026-12-31-share-python-core/tasks.md) en [de plancontrole](docs/research/plannen.md). 8a/b en 11a–d zijn afgerond en gearchiveerd. Volg de [gebruikersproef](docs/user/getting-started.md) voor 0.9.0. Voor 8c en 8d is nog geen change aangemaakt. Voor 06 blijft het stopbesluit gelden.

Controleer eerst per bestaande en geplande functie wat RobotCode al biedt, inclusief optionele CLI-pakketten. Dupliceer dat gedrag nooit. Leg de vergelijking vast en implementeer alleen wat ontbreekt.

Laat de extensie en de CLI dezelfde Python-kern gebruiken. De pakketnaam is `robotframework-robotclaude` en het terminalcommando is `robotclaude`. De extensie beheert een eigen geïsoleerde Python-omgeving buiten het project. Laat de projectomgeving en globale installatie intact. De eerdere beperking op Python-uitvoering geldt voor de MVP. Toets bij de migratie ook responstijd, foutafhandeling en behoud van de bestaande editorfuncties.

Gebruik Windows x64 met VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. Volg de [bouwcommando’s](docs/developer/releasing.md). Lever een geteste, versiegebonden omgeving met `Start.cmd` op volgens [de oplevereisen](AGENTS.md#definition-of-done). De gebruiker moet na afloop de editor en CLI op dezelfde demo kunnen vergelijken zonder opnieuw te bouwen. Bewaar de bestaande testversies.

## Projectafspraken

Gebruik de projectlokale OpenSpec-CLI via `npx --no-install openspec`. Houd ontwikkelskills in `.agents/skills/` en houd runtime-AI daarvan gescheiden. Leg beslissingen en bewijs bij de betreffende change vast. Vink taken alleen af na uitvoering. Wijzig bestaande hoofdscenario's uitsluitend via de OpenSpec-workflow.
