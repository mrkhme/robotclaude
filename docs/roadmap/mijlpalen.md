# Afgeronde mijlpalen

[Hoofdroadmap](../../roadmap.md) · [Insights](insights.md)

De tabellen beschrijven wat destijds is opgeleverd. Zie de [gebruikershandleiding](../../docs/user/getting-started.md) voor de huidige werking.

## Importreeks na 0.9.0

| Stap | Klaar | OpenSpec-naam | Resultaat |
| --- | :---: | --- | --- |
| 1 | ✅ | [`improve-project-wide-import-discovery`](../../openspec/changes/archive/2026-12-31-improve-project-wide-import-discovery/proposal.md) | Quick Fix, aanvullen en Fix All vinden bruikbare bronnen op elke diepte, vanuit suites én resources. |
| 2 | ✅ | [`investigate-robotcode-keyword-discovery`](../../openspec/changes/archive/2026-12-31-investigate-robotcode-keyword-discovery/proposal.md) | Een proef bepaalt welke keywordgegevens RobotCode veilig en betrouwbaar beschikbaar stelt. |
| 3 | ✅ | [`manage-keyword-catalog-automatically`](../../openspec/changes/archive/2026-12-31-manage-keyword-catalog-automatically/proposal.md) | RobotClaude houdt de standaardkeywords en bekende geïnstalleerde libraries actueel buiten de projectmap. |
| 4 | ✅ | [`repair-imports-by-keyword-usage`](../../openspec/changes/archive/2026-12-31-repair-imports-by-keyword-usage/proposal.md) | Quick Fix en Fix All herstellen onbekende resourcepaden op basis van de gebruikte keywords. |
| 5 | ✅ | [`discover-external-library-keywords`](../../openspec/changes/archive/2026-12-31-discover-external-library-keywords/proposal.md) | De gebruiker kan ook keywords van nog niet geïnstalleerde libraries ontdekken en ziet of een import bruikbaar is. |
| 6 | ✅ | [`streamline-import-actions`](../../openspec/changes/archive/2026-12-31-streamline-import-actions/proposal.md) | Directe importacties, betrouwbare uitzonderingen, gerichte meldingen en externe keywords tijdens typen. [Getest in 0.15.0](../../docs/research/import-actions.md). |
| 7 | ✅ | [`create-project-dependency-graph`](../../openspec/changes/archive/2026-12-31-create-project-dependency-graph/proposal.md) | [Create dependency graph](../../docs/user/dependencies.md) schrijft het hele project naar Markdown met Mermaid. |
| 8 | ✅ | [`stabilize-import-workflow`](../../openspec/changes/archive/2026-12-31-stabilize-import-workflow/proposal.md) | Importherstel, catalogus, Undo, diagram en uitgebreide demo. [Pakketproef 0.17.0](../../docs/research/import-workflow.md). |
| 9 | ✅ | [`make-python-primary` · fase 1](../../openspec/changes/archive/2027-01-01-make-python-primary/tasks.md) | Inventariseer de functies en scheid Python en VS Code in één repository. Bouw wheel en VSIX afzonderlijk. |
| 10 | ✅ | [`make-python-primary` · fase 2](../../openspec/changes/archive/2027-01-01-make-python-primary/proposal.md) | Maak de bestaande zelfstandige functies beschikbaar via de Python-CLI en test zonder editor. |
| 11 | ✅ | [`make-python-primary` · fase 3](../../openspec/changes/archive/2027-01-01-make-python-primary/design.md) | Beperk VS Code tot clienttaken. Vergelijk beide routes en test `robotclaude` zonder pad in de lokale demoterminal vóór en na herstart. |
| 12 | ✅ | [`unify-import-fixes`](../../openspec/changes/archive/2027-01-01-unify-import-fixes/proposal.md) | Vier Fix All-opdrachten, eerst via de CLI en daarna in de editor met één Undo. |
| 12a | ✅ | [`enforce-python-client-boundary`](../../openspec/changes/archive/2027-01-01-enforce-python-client-boundary/proposal.md) | Test het lokale wheel in een project-venv en vergelijk alle vier de herstelvoorstellen met de minimale VS Code-client. |
| — | ✅ | [Voorwaartse deelgrafen](../../openspec/changes/archive/2027-01-02-improve-dependency-graph/proposal.md) | [0.20.0](../../docs/research/project-graph.md#pakketproef-0200) · Selectie, diepte, keywordlabels en Markdown- of MMD-export. |

Zie de [pakketproef van stap 8](../../docs/research/import-workflow.md). Stappen 9–11 vormen [één migratie](../../docs/research/python-product.md). Zie de pakketproeven voor [stap 12](../../docs/research/fix-all.md#pakketproef-0190) en [12a](../../docs/research/python-product.md#pakketproef-0191).

## Na de MVP opgeleverd

| Item | Klaar | Onderdeel | Resultaat |
| --- | :---: | --- | --- |
| 1 | ✅ | [Fix All Missing Imports](../../openspec/changes/archive/2026-12-31-fix-all-missing-imports/proposal.md) voor geplakte suites | Afgerond in [0.7.0](../../docs/user/auto-import.md#fix-all-missing-imports). Start via Ctrl+., opdrachtenpalet of het submenu RobotClaude. Vanaf 0.15.0 bij volledige zekerheid direct toepassen, anders eerst Quick Pick. Herstel alle imports met één Undo. |
| 5a | ✅ | [Ongebruikte imports automatisch verwijderen](../../openspec/changes/archive/2026-12-31-auto-remove-unused-imports/proposal.md) | Getest in 0.14.0. Kies het moment per werkmap en bescherm afzonderlijke imports. |
| 12 | ✅ | [Gedeelde Python-kern voor extensie en CLI](../../openspec/changes/archive/2026-12-31-share-python-core/proposal.md) | [Implementatie en vergelijking](../../docs/research/shared-core.md) vóór 8 en 11. [CLI en CI](../../docs/user/cli.md) gebruiken dezelfde kern als de editor. |
| 8a | ✅ | [Robot en Markdown wisselen](../../openspec/changes/archive/2026-12-31-convert-robot-markdown/proposal.md) | Samen met 8b. Eén opdracht voor `.robot` en `.robot.md` met diff, bevestiging en exact herstel. Bewaar handgeschreven Markdown en blokkeer verlies. |
| 8b | ✅ | [Instelbare presentatie](../../openspec/changes/archive/2026-12-31-convert-robot-markdown/design.md) | Kies koppen en zichtbaarheid per onderdeel. Verberg bijvoorbeeld Settings via HTML-commentaar. Teststappen en `[Documentation]` blijven Robot-code. |
| 11a | ✅ | [Mermaid-projectoverzicht](../../openspec/changes/archive/2026-12-31-map-suite-dependencies/proposal.md) | Toon standaard alle suites en resources van één workspacefolder met hun directe imports. Maak indirecte paden, gedeelde bronnen, cycli en onopgeloste imports herkenbaar. |
| 11b | ✅ | [Impactanalyse](../../openspec/changes/archive/2026-12-31-trace-import-impact/proposal.md) | Historisch. De omgekeerde zoekopdracht verviel in 0.20.0. |
| 11c | ✅ | [Mogelijk ongebruikte imports en resources](../../openspec/changes/archive/2026-12-31-highlight-unused-dependencies/proposal.md) | Markeer imports zonder gevonden gebruik en resources zonder bekend pad vanaf een suite afzonderlijk. Maak onzekerheid zichtbaar. |
| 11d | ✅ | [Interactief diagram en Markdown-export](../../openspec/changes/archive/2026-12-31-explore-dependency-diagrams/proposal.md) | Historisch. De interactieve viewer verviel in 0.16.0. Zie [de viewer](insights.md#een-webinterface) voor het vervolg. |

## Impactanalyse van suiteafhankelijkheden

Sinds 0.20.0 volgt `--dependencies` imports van de importeur naar de bron. Voor gebruikers van een bron volg je binnenkomende pijlen in het [hele project](../../docs/user/dependencies.md#overstappen-naar-0200). `--impact` is vervallen. Zie de [versiegeschiedenis](../../CHANGELOG.md) voor de eerdere viewer.

## Uitzonderingen en verwijderen bij importcontrole

De [importcontrole](../../openspec/changes/archive/2026-12-31-inspect-unused-imports/proposal.md) is [getest](../../docs/research/import-usage.md) en staat sinds 0.19.0 standaard aan. [Automatisch verwijderen](../../docs/research/auto-remove.md#pakketproef-0171) blijft standaard uit. Zie de [instellingen](../../docs/user/configuration.md#importcontrole-vanaf-060).

**5a · Getest in 0.14.0.** Met de importcontrole aan bepaalt `robotclaude.unusedImports.autoRemove` wanneer ongebruikte Resource- en Library-regels verdwijnen. Kies `off` (standaard), `immediate` na de laatste aanroep, `onAutoSave` of `onManualSave`. Indirect en onzeker gebruik blijven beschermd.

De commentaarregel `# robotclaude.unusedImports.autoRemove: off` voorkomt verwijdering en meldingen voor uitsluitend de import direct eronder. Automatische bewerkingen vereisen geen bevestiging en zijn samen met één Undo te herstellen. Sinds 0.15.0 verwijdert de handmatige actie de gekozen regel direct. Zie [ontwerp](../../openspec/changes/archive/2026-12-31-auto-remove-unused-imports/design.md) en [taken](../../openspec/changes/archive/2026-12-31-auto-remove-unused-imports/tasks.md).

## Gedeelde kern en testomgeving

Item 12 ging vooraf aan 8 en 11. Zie [de zeven fasen](../../openspec/changes/archive/2026-12-31-share-python-core/tasks.md), [bewijs voor 0.8.0](../../docs/research/shared-core.md), [conversie](../../docs/research/robot-markdown.md) en [diagrammen in 0.9.0](../../docs/research/dependencies.md). Volg nu [ADR 007](../../docs/decisions/ADR-007-python-product.md) en de [pakketprocedure](../../docs/developer/releasing.md).

## Oorspronkelijke reeks 00 t/m 06

00–05 zijn afgerond en [lokaal getest in 0.5.1](../../docs/research/mvp-0.5.1.md). De oorspronkelijke afbakening hieronder geldt voor die versie.

### Twee gelijkwaardige routes in de MVP

1. **Na typen of plakken.** Na het kopiëren van een testcase onderstreept RobotCode bijvoorbeeld `Log In As Customer`. Met Ctrl+. kiest de gebruiker `Import Resource · ../resources/auth.resource`. De bestaande aanroep blijft staan. Bij meerdere treffers is elke bron een aparte keuze.
2. **Tijdens typen.** De gebruiker typt `Log In As` in een keywordcel en kiest een suggestie met zichtbaar bronpad. In één bewerking verschijnen de volledige naam en de import. Afbreken verandert niets. Deze route wacht niet op een foutmelding.

Beide routes ondersteunen ook een library uit een lokale catalogus, bijvoorbeeld `Append To List` uit `Collections`. Automatisch betekent voor de MVP dat het accepteren van één actie ook de import regelt. Alleen typen, plakken, opslaan of een diagnose ontvangen verandert de Settings nooit.

### Bewijs per technische stap

| Nr. | Klaar | Fase en voorstel | Vereist | Bewijs om verder te gaan |
| --- | :---: | --- | --- | --- |
| 00 | ✅ | [Projectdocumentatie](../../openspec/changes/archive/2026-12-30-establish-project-documentation/proposal.md) | — | Documentatiestructuur en verantwoordelijkheden |
| 01 | ✅ | [Lokale tooling en skills](../../openspec/changes/archive/2026-12-30-bootstrap-development-environment/proposal.md) | 00 | Schone installatie, F5, tests en lokaal installeerbare VSIX |
| 02 | ✅ | [RobotCode-proef](../../openspec/changes/archive/2026-12-30-verify-robotcode-integration/proposal.md) | 01 | Metingen in een echte host voor diagnostics, symbolen, completion en herstel na import |
| 03 | ✅ | [Lokale bronnen en importstatus](../../openspec/changes/archive/2026-12-30-index-keyword-sources/proposal.md) | 02, besluit over brongegevens | Gedeelde index voor resources en expliciet geconfigureerde libraries, met herkomst en conflicten |
| 04 | ✅ | [Importbewerking en Quick Fix](../../openspec/changes/archive/2026-12-30-add-keyword-import-fixes/proposal.md) | 03 | Gekopieerde aanroep werkt, bestaande opmaak blijft intact, één Undo herstelt het document |
| 05 | ✅ | [Aanvullen inclusief import](../../openspec/changes/archive/2026-12-31-complete-unimported-keywords/proposal.md) | 03 en de importbewerking uit 04 | Selecteren, annuleren en Undo werken naast RobotCode |
| 06 | ◐ | [Optionele AI-suggesties](../../openspec/changes/suggest-keywords-with-ai/proposal.md) | Na vrijgave MVP en aparte keuze van model en gegevensbeleid | Alleen op verzoek, aantoonbare meerwaarde boven lokale zoekresultaten, geen autonome edits |

### Documentatie bij oplevering

00 legt de basis in Markdown. Iedere volgende change levert de bijbehorende gebruikersstappen in `docs/user/`, ontwikkelinformatie in `docs/developer/` en een gecontroleerd voorbeeld. Bewaar metingen in `docs/research/` en blijvende ontwerpbesluiten met afwegingen in `docs/decisions/`. Houd README en CHANGELOG actueel. Controleer de Definition of Done in AGENTS.md vóór afronding.

### Afbakening van de eerste release

| Gebied | In de MVP | Later of alleen na onderzoek |
| --- | --- | --- |
| Platform | Lokale VS Code Desktop, Windows als eerste testomgeving, samen met RobotCode | Web, SSH, containers en certificering op andere platforms |
| Robot-syntax | Engelstalige secties, spatiegescheiden cellen, gewone statische aanroepen in tests, tasks en user keywords | Pipes, vertaalde secties, templates, BDD-prefixen, embedded arguments, dynamische namen, geneste Run Keyword-aanroepen |
| Bronnen | Lokale `.resource`-bestanden binnen dezelfde workspacefolder, library zonder verplichte constructorargumenten via vooraf gemaakte Libdoc-JSON en expliciete importnaam | Willekeurige Python-omgevingen doorzoeken, dynamische libraries, aliasgeneratie, variabele paden, gedeelde externe mappen |
| Doel | Eén geopend `.robot`- of `.resource`-bestand. Relatief Resource-pad of Library-naam. Settings zo nodig toevoegen | Meerdere bestanden, imports herordenen, verwijderen of bij verplaatsen herschrijven |
| Beslissing | Expliciete bronkeuze, ook bij één treffer. Onzekere importstatus blokkeert onveilige voorstellen | Automatisch bij opslaan of tijdens typen, bulkherstel met preview |
| AI | Projectlokale ontwikkelskills en herbruikbare kandidaatgegevens | AI voor eindgebruikers, providerkeuze, kosten en toestemming |

De librarycatalogus begrenst de eerste versie bewust. Een aanwezige JSON-beschrijving bewijst niet dat de library geïnstalleerd is. Controleer dit in het testproject met de echte interpreter. De extensie installeert zelf geen libraries.

### Besluit na de technische proef

RobotCode 2.9.0 bevat in de lokaal bekeken broncode de diagnose `robotcode / KeywordNotFound`. De [hostproef](../../docs/research/robotcode-compatibility.md) bevestigde de diagnose. Workspace Symbols miste gesloten definities en verwees na hernoemen nog naar oude paden. Daarom gebruikt de MVP de lokale index. Gebruik publieke interfaces. Geef de voorkeur aan hergebruik als dekking, actualiteit en bronpad aantoonbaar voldoende zijn. Val anders terug op een lokale index. Blokkeer afhankelijke oplevering als de diagnose of de combinatie van twee edits onbetrouwbaar blijkt. Leg dan eerst een alternatief ter beoordeling voor.

### Acceptatie van de MVP

Gebruik een geïsoleerde fixture met één suite, twee resources met een gedeelde naam, een indirect geïmporteerde resource en Collections. Voer de matrix uit met de vastgelegde versies en zonder netwerk na installatie.

| Proef | Klaar | Verwacht resultaat |
| --- | :---: | --- |
| Resource en library × plakken en aanvullen | ✅ | Alle vier combinaties geven de gekozen import precies één keer. RobotCode meldt voor die aanroep geen ontbrekend keyword meer. Robot Framework dry-run slaagt. |
| Twee gelijknamige bronnen | ✅ | Bronpad of library is vooraf zichtbaar. Alleen de geselecteerde bron wordt toegevoegd. |
| Bestaand, indirect, onbekend of ongeldig | ✅ | Geen dubbel importvoorstel, geen verzonnen match, geen beschadiging bij ongeldige syntax |
| Annuleren, verouderde selectie en Undo | ✅ | Geen gedeeltelijke wijziging. Eén Undo herstelt de oorspronkelijke tekst na acceptatie. |
| Nieuwe Settings, bestaande commentaren en CRLF | ✅ | Alleen de noodzakelijke tekst verandert. Vergelijk het hele bestand met een verwachte versie. |
| RobotCode ontbreekt of wordt uitgeschakeld | ✅ | Geen crash, geen automatische wijzigingen, duidelijke uitleg bij expliciet opvragen van de status |
| Privacy en distributie | ✅ | Geen modelverkeer, geen Python-uitvoering door de toenmalige MVP-extensie, geen ontwikkelskills of testprojecten in de VSIX |

Release vereist groen `npm run verify`, een gecontroleerde VSIX, vastgelegde meetresultaten en bekende beperkingen in de README. Test ook de geïnstalleerde VSIX buiten de ontwikkelmap.
