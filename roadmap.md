# RobotClaude | Roadmap

**Status** · [Voorwaartse deelgrafen](openspec/changes/archive/2027-01-02-improve-dependency-graph/proposal.md) getest in [0.20.0](docs/research/project-graph.md#pakketproef-0200). [Stap 12a](docs/research/python-product.md#pakketproef-0191) getest in 0.19.1. [Stap 12](docs/research/fix-all.md#pakketproef-0190) getest in 0.19.0. [Python-product en VS Code-client](docs/research/python-product.md) getest in 0.18.0. [Direct opruimen van Browser](docs/research/auto-remove.md#pakketproef-0171) is getest in 0.17.1. [Importherstel en uitgebreide demo](docs/research/import-workflow.md) zijn getest in 0.17.0. De [projectgraaf](docs/research/project-graph.md) is getest in 0.16.0. De [importreeks](#importreeks-na-090) en [automatisch verwijderen](docs/research/auto-remove.md) zijn getest tot en met 0.14.0. [Item 12](docs/research/shared-core.md) verbindt editor en CLI in 0.8.0. De pakketproef is geslaagd. 8a/b en 11a–d zijn getest in de lokale versie 0.9.0. Zie [conversie](docs/research/robot-markdown.md) en [diagrammen](docs/research/dependencies.md). 00–05 gereed. [MVP 0.5.1](docs/research/mvp-0.5.1.md) lokaal getest. 06 lokaal onderzocht. [Stopbesluit](docs/research/ai-evaluation.md) vóór echte aanvragen. Alleen de providerproef blijft open binnen 00–06. Na de MVP zijn de importcontrole en [Fix All in 0.7.0](docs/research/fix-all.md) lokaal getest.

**Voorbereiding van de alpha** · [Versieonderzoek](openspec/changes/archive/2027-01-01-investigate-version-compatibility/tasks.md) afgerond. [Resultaten en herhaalstappen](docs/research/version-compatibility.md). Herhaal de matrix met de uiteindelijke pakketversie vóór verruiming van de ondersteuning.

**Eerstvolgende stap voor de alpha** · Onderzoek in [13a](#publicatie-van-de-alpha) hoe de CLI naast bestaande projectomgevingen werkt.

## Doel

RobotClaude is een zelfstandig Python-product. Elke zelfstandige functie komt eerst beschikbaar via de CLI. De VS Code-extensie gebruikt dezelfde Python-logica.

Een Robot Framework-ontwikkelaar kan een bestaand keyword gebruiken zonder eerst uit te zoeken welk bestand of welke library het levert. RobotClaude vult RobotCode aan. Het laat de ontwikkelaar kiezen welke bron wordt geïmporteerd en wijzigt alleen het actieve document. Alle kernfuncties werken lokaal, zonder model, API-sleutel of account.

### Twee gelijkwaardige routes in de MVP

1. **Na typen of plakken.** Na het kopiëren van een testcase onderstreept RobotCode bijvoorbeeld `Log In As Customer`. Met Ctrl+. kiest de gebruiker `Import Resource · ../resources/auth.resource`. De bestaande aanroep blijft staan. Bij meerdere treffers is elke bron een aparte keuze.
2. **Tijdens typen.** De gebruiker typt `Log In As` in een keywordcel en kiest een suggestie met zichtbaar bronpad. In één bewerking verschijnen de volledige naam en de import. Afbreken verandert niets. Deze route wacht niet op een foutmelding.

Beide routes ondersteunen ook een library uit een lokale catalogus, bijvoorbeeld `Append To List` uit `Collections`. Automatisch betekent voor de MVP dat het accepteren van één actie ook de import regelt. Alleen typen, plakken, opslaan of een diagnose ontvangen verandert de Settings nooit.

## Uitvoeringsvolgorde

**Klaar** · ✅ afgerond · ◐ gedeeltelijk afgerond · ☐ open. Zie [Na de MVP](#na-de-mvp) voor de resterende uitbreidingen.

Het stopbesluit voor 06 blijft gelden. Controleer bij hervatten [AGENTS.md](AGENTS.md), de actieve taken, het archief en het bewijs per stap.

### Vervolg na 0.14.0

| Stap | Klaar | OpenSpec-naam | Resultaat |
| --- | :---: | --- | --- |
| 6 | ✅ | [`streamline-import-actions`](openspec/changes/archive/2026-12-31-streamline-import-actions/proposal.md) | Directe importacties, betrouwbare uitzonderingen, gerichte meldingen en externe keywords tijdens typen. [Getest in 0.15.0](docs/research/import-actions.md). |
| 7 | ✅ | [`create-project-dependency-graph`](openspec/changes/archive/2026-12-31-create-project-dependency-graph/proposal.md) | [Create dependency graph](docs/user/dependencies.md) schrijft het hele project naar Markdown met Mermaid. |
| 8 | ✅ | [`stabilize-import-workflow`](openspec/changes/archive/2026-12-31-stabilize-import-workflow/proposal.md) | Importherstel, catalogus, Undo, diagram en uitgebreide demo. [Pakketproef 0.17.0](docs/research/import-workflow.md). |
| 9 | ✅ | [`make-python-primary` · fase 1](openspec/changes/archive/2027-01-01-make-python-primary/tasks.md) | Inventariseer de functies en scheid Python en VS Code in één repository. Bouw wheel en VSIX afzonderlijk. |
| 10 | ✅ | [`make-python-primary` · fase 2](openspec/changes/archive/2027-01-01-make-python-primary/proposal.md) | Maak de bestaande zelfstandige functies beschikbaar via de Python-CLI en test zonder editor. |
| 11 | ✅ | [`make-python-primary` · fase 3](openspec/changes/archive/2027-01-01-make-python-primary/design.md) | Beperk VS Code tot clienttaken. Vergelijk beide routes en test `robotclaude` zonder pad in de lokale demoterminal vóór en na herstart. |
| 12 | ✅ | [`unify-import-fixes`](openspec/changes/archive/2027-01-01-unify-import-fixes/proposal.md) | Vier Fix All-opdrachten, eerst via de CLI en daarna in de editor met één Undo. |
| 12a | ✅ | [`enforce-python-client-boundary`](openspec/changes/archive/2027-01-01-enforce-python-client-boundary/proposal.md) | Test het lokale wheel in een project-venv en vergelijk alle vier de herstelvoorstellen met de minimale VS Code-client. |
| 13 | ☐ | [13a–13i](#publicatie-van-de-alpha) · item 19 | Bereid de eerste Python-alpha voor en publiceer de geteste pakketten op PyPI. |
| 14 | ☐ | [Installatieproef](#publicatie-van-de-alpha) · item 20 | Installeer vanaf PyPI in een schone testomgeving en vergelijk de CLI met de editor. |
| 15 | ☐ | [15a–15d](#publicatie-van-de-alpha) · item 21 | Test de VSIX, publiceer een Marketplace-pre-release en verzamel feedback van de eerste gebruikers. |
| 16 | ☐ | [`add-keyword-explorer`](openspec/changes/add-keyword-explorer/proposal.md) · item 22 | Toon importeerbare keywords en redenen voor ontbrekende suggesties. Lever eerst de leesbare CLI en daarna een doorzoekbare VS Code-zijbalk. |

Stappen 9–11 vormen samen één change. De itemnummers uit [Na de MVP](#na-de-mvp) blijven stabiel voor bestaande verwijzingen.

### Publicatie van de alpha

Begin met de zelfstandige Python-CLI. De eerste testgroep is klein, maar de pakketten op PyPI en de Marketplace zijn openbaar. Leg vóór elke publicatie vast welke bestanden en versie zijn goedgekeurd. De onderstaande stappen zijn nog te plannen in OpenSpec.

| Stap | Klaar | Onderdeel | Wanneer gereed |
| --- | :---: | --- | --- |
| 13a | ☐ | Installatie en compatibiliteit | Test de CLI in een eigen venv en via pipx. Bepaal de ondersteunde Python-versies en test projecten met RF 7.3.2, 7.4.2 en 7.5.1 naast de geïsoleerde kern. Controleer librarydetectie, keywordcatalogus en Markdown. Leg beperkingen vast en toon aan dat projectpakketten en lockfiles gelijk blijven. |
| 13b | ☐ | Naam en migratie | Kies de productnaam. Robot Framework Insights is kandidaat. Controleer naamgebruik, PyPI, GitHub en Marketplace. Leg pakketnaam, Python-module, CLI, uitgever, extensie-ID en instellingen vast. Test migratie van bestaande configuratie en documenteer de overstap vanaf RobotClaude. |
| 13c | ☐ | Licentie | Beslis over Apache-2.0 als opvolger van ISC. Controleer rechten op bijdragen en licenties van meegeleverde code, libraries en Python-runtime. Verifieer LICENSE, eventuele NOTICE en metadata in de distributies. |
| 13d | ☐ | Engels en lokalisatie | Maak CLI-help, meldingen, rapporten, opdrachten, menu’s en instellingen Engelstalig. Bereid vertalingen voor met een Engelse terugvaltaal. Test de tekst in CLI en editor en behoud machineleesbare uitvoer en bestaande configuratiesleutels of migreer ze expliciet. |
| 13e | ☐ | Publieke documentatie | Schrijf een Engelse README, Quick Start, demo, CLI-voorbeelden, compatibiliteitstabel, bekende beperkingen, changelog en bijdragehandleiding. Laat een tester installatie, gebruik, bijwerken en verwijderen volgen. Vermeld hoe de tester problemen veilig kan melden. |
| 13f | ☐ | Logo en presentatie | Werk na de naamkeuze het idee van een robothoofd met verbonden knooppunten uit. Controleer herkenbaarheid op klein formaat en op lichte en donkere achtergronden. Bereid iconen en schermafbeeldingen voor beide productpagina’s voor. |
| 13g | ☐ | Versies en releaseproces | Leg de koppeling vast tussen Python-alpha’s, numerieke VS Code-pre-releases en de meegeleverde kern. Pas versiecontroles en projectafspraken samen aan. Test de releaseworkflow met GitHub Actions, PyPI Trusted Publishing en een afzonderlijke goedkeuring voor publicatie. |
| 13h | ☐ | Python-pakketproef | Vul Engelse pakketmetadata, projectlinks en classifiers aan. Bouw wheel en bronpakket uit dezelfde commit, controleer de inhoud en test installatie uit beide. Oefen via TestPyPI in een schone omgeving. Bewaar de geteste bestanden, SHA-256 en testresultaten. |
| 13i | ☐ | PyPI-alpha | Publiceer na goedkeuring exact de geteste bestanden. Controleer projectpagina, alpha-aanduiding, versie en SHA-256 van beide downloads. |
| 14 | ☐ | Proef vanaf PyPI | Installeer de alpha met de gedocumenteerde opdracht in een schone omgeving zonder checkout. Test de CLI zonder editor en vergelijk daarna importcontrole, herstelvoorstellen en grafen met de lokale editor op dezelfde demo. Controleer bijwerken en verwijderen. |
| 15a | ☐ | Editorcompatibiliteit | Herhaal de [versiematrix](docs/research/version-compatibility.md) met de releasekandidaat. Controleer de gebruikte API’s en test dezelfde VSIX op VS Code 1.131.0 en 1.151.1 met RobotCode 2.7.0, 2.8.0 en 2.9.0. Pas minimumversie, pakketcontroles en status pas aan op basis van het bewijs. |
| 15b | ☐ | Marketplace en VSIX | Verifieer uitgeversaccount, extensie-ID, platform, Engelstalige productpagina en installatie van de runtime. Volg de [pakketprocedure](docs/developer/releasing.md) met de definitieve VSIX. Bewaar broncommit, hashes, testprofiel en herstartbare demo. |
| 15c | ☐ | Marketplace-pre-release | Publiceer na stap 14 en goedkeuring de geteste VSIX via het pre-releasekanaal. Installeer vanuit de Marketplace in een schoon profiel met RobotCode. Controleer status, Ctrl+., Ctrl+Space, Settings, Undo, herstart en verwijderen. |
| 15d | ☐ | Kleine testgroep | Bereid een korte uitnodiging met installatieopdrachten, demo en feedbackroute voor. Verzamel gebruikte versies, installatieproblemen en reproduceerbare bevindingen. Prioriteer fixes en beslis over de volgende alpha of bèta. |

### Importreeks na 0.9.0

| Stap | Klaar | OpenSpec-naam | Resultaat |
| --- | :---: | --- | --- |
| 1 | ✅ | [`improve-project-wide-import-discovery`](openspec/changes/archive/2026-12-31-improve-project-wide-import-discovery/proposal.md) | Quick Fix, aanvullen en Fix All vinden bruikbare bronnen op elke diepte, vanuit suites én resources. |
| 2 | ✅ | [`investigate-robotcode-keyword-discovery`](openspec/changes/archive/2026-12-31-investigate-robotcode-keyword-discovery/proposal.md) | Een proef bepaalt welke keywordgegevens RobotCode veilig en betrouwbaar beschikbaar stelt. |
| 3 | ✅ | [`manage-keyword-catalog-automatically`](openspec/changes/archive/2026-12-31-manage-keyword-catalog-automatically/proposal.md) | RobotClaude houdt de standaardkeywords en bekende geïnstalleerde libraries actueel buiten de projectmap. |
| 4 | ✅ | [`repair-imports-by-keyword-usage`](openspec/changes/archive/2026-12-31-repair-imports-by-keyword-usage/proposal.md) | Quick Fix en Fix All herstellen onbekende resourcepaden op basis van de gebruikte keywords. |
| 5 | ✅ | [`discover-external-library-keywords`](openspec/changes/archive/2026-12-31-discover-external-library-keywords/proposal.md) | De gebruiker kan ook keywords van nog niet geïnstalleerde libraries ontdekken en ziet of een import bruikbaar is. |

**1. Projectbreed zoeken.** De [gedeelde kern](docs/research/shared-core.md) doorloopt de geopende projectmap al recursief. Reproduceer eerst in de editor wanneer een kandidaat wegvalt. Test vanuit een suite én een resource met `resource/n1/s1/login.resource`, bronnen buiten `resource/`, een verplaatst bestand en een onbekende library. Maak zichtbaar welke afhankelijkheid een voorstel blokkeert. Behoud onafhankelijke voorstellen waar de veiligheid aantoonbaar is.

Neem binnen de bestaande mapgrenzen alle `.resource`- en `.robot`-bestanden mee, ook gesloten bestanden en actuele editorbuffers. Toets bij `.robot` of de inhoud geldig is als resource. Een suite met tests of taken kan zelf imports ontvangen, maar mag geen Resource-import worden. Controleer relatieve paden, indirecte imports en cycli.

**2. RobotCode onderzoeken.** Vergelijk de [editor en optionele CLI-onderdelen](docs/research/robotcode-overlap.md) van RobotCode 2.9.0 voor zichtbare keywords, gesloten resources en geïnstalleerde libraries die nog nergens zijn geïmporteerd. Onderzoek of de informatie achter `getDocumentKeywords`, `getDocumentImports` en `getLibraryDocumentation` via een ondersteunde publieke interface bereikbaar is. Meet actualiteit en responstijd. Controleer of opvragen librarycode kan uitvoeren. Leg vóór stap 3 per bron vast wat herbruikbaar is, wat veilig lokaal kan worden aangevuld en waar de dekking ophoudt.

**3. Catalogus automatisch beheren.** Dek alle publieke keywords van BuiltIn en de standaardlibraries van Robot Framework 7.5.1. Laat zichtbare aanvullingen aan RobotCode en voeg nooit een import voor BuiltIn toe. Onderzoek geïnstalleerde libraries via de gekozen interpreter en veilige metadata, ook zonder dependencybestand. Meld beperkingen bij dynamische keywords of vereiste initialisatie. Voer geen projectcode uit en laad geen onderzochte libraries.

Vereis geen handmatige JSON-bestanden of projectconfiguratie. Bewaar een eventuele cache buiten het project, gescheiden per omgeving en versie. Vernieuw bij wisseling van interpreter of gewijzigde pakketten en bied handmatig vernieuwen aan. Houd bestaande expliciete bronnen bruikbaar. Controleer dat editor en CLI met dezelfde bronnen tot dezelfde conclusies komen.

**4. Onbekende imports herstellen.** Gebruik de actuele RobotCode-melding op de Resource-regel. Toon per kandidaat het pad en welke nog onopgeloste aanroepen de bron verklaart. Zo kan `authentication.resource` vier van vier keywords leveren voor een verdwenen `oud.resource`. Na keuze vervangt Quick Fix het pad in de bestaande regel. Gelijkenis van bestandsnamen is geen voorwaarde.

Laat [Fix All](docs/user/auto-import.md#fix-all-missing-imports) ook een opgesplitste resource en meerdere ontbrekende imports samen beoordelen. Controleer indirecte beschikbaarheid, variabelen, conflicten en cycli. Volledige keyworddekking alleen bewijst geen veilige vervanging. Toon onzekerheid, laat de gebruiker kiezen of overslaan en behoud opmaak en commentaar. Bevestig de gezamenlijke diff voor het actieve bestand en herstel alles met één Undo.

**5. Externe keywords ontdekken.** Begin met Browser, SeleniumLibrary en RequestsLibrary. Onderzoek versiegebonden referentiegegevens met controleerbare herkomst voor libraries die lokaal ontbreken. Toon de importnaam, pakketnaam, versie en beschikbaarheid. Geef lokale versiegegevens voorrang. Vanaf 0.15.0 voegt expliciet aanvullen ook bij ontbrekende installatie de import toe. Toon de status vóór de keuze. Test ook zonder `pyproject.toml`, zonder uv en met een interpreter buiten het project.

**Later apart beslissen over installatie en synchronisatie.** De vijf stappen laten dependencies, lockfiles en Python-omgevingen intact. Onderzoek voor een eventuele vervolgchange hoe de gebruiker interpreter, pakketbeheerder en configuratie kiest, ook bij meerdere omgevingen of zonder projectmanifest. Onderzoek bijvoorbeeld of de gebruiker libraries uit PyPI kan kiezen, de wijzigingen in `pyproject.toml` kan controleren en daarna met uv kan synchroniseren. Veronderstel geen `.venv`, uv of `pyproject.toml`. Beslis vooraf over de projectafspraken, toestemming, netwerkverkeer, initialisatie en herstel bij fouten.

### Oorspronkelijke reeks 00 t/m 06

**Startopdracht voor één doorlopende sessie van deze reeks**

> Voer alle changes 00 t/m 06 in deze roadmap in volgorde uit volgens AGENTS.md. Hervat bij de eerste open stap. Implementeer, test, documenteer, commit en push per mijlpaal. Synchroniseer en archiveer elke voltooide change en ga direct verder. Lever na 05 een lokaal geteste VSIX met testproject en korte testinstructie op. Bewaar die versie tijdens 06 en respecteer het afzonderlijke besluit over echte modelaanvragen.

**Startpunt voor een nieuwe chat.** Lees eerst [AGENTS.md](AGENTS.md). Volg de nummers hieronder, ook als OpenSpec de changes op wijzigingsdatum toont. Begin bij 00 of hervat de eerste onafgeronde change. Controleer `tasks.md`, bewijs en eventuele blokkades. Een volledig voorstel betekent alleen dat de planning klaar is.

| Stap | Klaar | OpenSpec-naam | Startvoorwaarde |
| --- | :---: | --- | --- |
| 00 | ✅ | [establish-project-documentation](openspec/changes/archive/2026-12-30-establish-project-documentation/proposal.md) | Eerst de documentatiestructuur, verantwoordelijkheden en controle inrichten |
| 01 | ✅ | `bootstrap-development-environment` | 00 afgerond |
| 02 | ✅ | `verify-robotcode-integration` | 01 afgerond |
| 03 | ✅ | `index-keyword-sources` | 02 afgerond met onderbouwde keuze voor brongegevens |
| 04 | ✅ | `add-keyword-import-fixes` | 03 afgerond en betrouwbare diagnose bevestigd |
| 05 | ✅ | `complete-unimported-keywords` | 04 afgerond en gecombineerde bewerking bewezen |
| 06 | ◐ | `suggest-keywords-with-ai` | Optioneel na de MVP. Eerst lokale vergelijking en apart besluit vóór een echte modelaanvraag |

De MVP wordt na 05 beoordeeld. Bij een blokkade blijft de betreffende stap open. Leg vast welke proef of beslissing nog nodig is. Parallel werk binnen een stap mag als de deeltaken onafhankelijk zijn.

### Bewijs per technische stap

| Nr. | Klaar | Fase en voorstel | Vereist | Bewijs om verder te gaan |
| --- | :---: | --- | --- | --- |
| 01 | ✅ | [Lokale tooling en skills](openspec/changes/archive/2026-12-30-bootstrap-development-environment/proposal.md) | 00 | Schone installatie, F5, tests en lokaal installeerbare VSIX |
| 02 | ✅ | [RobotCode-proef](openspec/changes/archive/2026-12-30-verify-robotcode-integration/proposal.md) | 01 | Metingen in een echte host voor diagnostics, symbolen, completion en herstel na import |
| 03 | ✅ | [Lokale bronnen en importstatus](openspec/changes/archive/2026-12-30-index-keyword-sources/proposal.md) | 02, besluit over brongegevens | Gedeelde index voor resources en expliciet geconfigureerde libraries, met herkomst en conflicten |
| 04 | ✅ | [Importbewerking en Quick Fix](openspec/changes/archive/2026-12-30-add-keyword-import-fixes/proposal.md) | 03 | Gekopieerde aanroep werkt, bestaande opmaak blijft intact, één Undo herstelt het document |
| 05 | ✅ | [Aanvullen inclusief import](openspec/changes/archive/2026-12-31-complete-unimported-keywords/proposal.md) | 03 en de importbewerking uit 04 | Selecteren, annuleren en Undo werken naast RobotCode |
| 06 | ◐ | [Optionele AI-suggesties](openspec/changes/suggest-keywords-with-ai/proposal.md) | Na vrijgave MVP en aparte keuze van model en gegevensbeleid | Alleen op verzoek, aantoonbare meerwaarde boven lokale zoekresultaten, geen autonome edits |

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

## Na de MVP

De nummers hieronder blijven staan voor bestaande verwijzingen. De nummers staan los van de [importreeks na 0.9.0](#importreeks-na-090).

| Item | Klaar | Mogelijkheid | Beslispunt voor een eigen change |
| --- | :---: | --- | --- |
| 1 | ✅ | [Fix All Missing Imports](openspec/changes/archive/2026-12-31-fix-all-missing-imports/proposal.md) voor geplakte suites | Afgerond in [0.7.0](docs/user/auto-import.md#fix-all-missing-imports). Start via Ctrl+., opdrachtenpalet of het submenu RobotClaude. Vanaf 0.15.0 bij volledige zekerheid direct toepassen, anders eerst Quick Pick. Herstel alle imports met één Undo. |
| 1b | ☐ | Optioneel uitgebreid overzicht voor Fix All | Beoordeel na fase 1 of grote suites een apart selectietabblad nodig hebben. Werk in een eigen change filteren, bronkeuzes en behoud van de Quick Pick-selectie uit. |
| 2 | ☐ | Ontbrekende imports automatisch toevoegen bij opslaan of na een typestop | Alleen opt-in. Eerst aantonen dat onvolledige invoer en conflicten nooit tot ongewenste imports leiden. |
| 3 | ◐ | Uitgebreidere Robot-syntax en librarydetectie | Stappen 2, 3 en 5 leveren de eerste librarydetectie. Overweeg later ook MQ. Kies voor uitbreiding van de syntax per vorm eigen fixtures. |
| 4 | ☐ | Projectbrede Keyword Explorer en vergelijkbare namen | Vergelijk met RobotCode. Meet eerst lokale tekstmatching. Evalueer daarna voorstel 06. |
| 5 | ◐ | Importpaden herstellen, afhankelijkheden tonen en imports organiseren | Padherstel is klaar in stap 4 van de importreeks. Imports organiseren staat nog open. Zie 11a–d voor afhankelijkheden en 5a voor automatisch verwijderen. Bewaak indirect gebruik, initialisatie en importvolgorde. |
| 5a | ✅ | [Ongebruikte imports automatisch verwijderen](openspec/changes/archive/2026-12-31-auto-remove-unused-imports/proposal.md) | Getest in 0.14.0. Kies het moment per werkmap en bescherm afzonderlijke imports. |
| 6 | ☐ | Sneltoets voor Quick Fix | Onderzoek hoe de bestaande VS Code-sneltoets instelbaar blijft en hoe conflicterende toetscombinaties worden uitgelegd. |
| 7 | ☐ | Imperatieven voor keywordnamen | Onderzoek een configureerbare lijst met suggesties zoals Open, Verifieer en Sluit via een sneltoets en een afzonderlijk instelbare melding bij namen die niet aan de conventie voldoen. |
| 8a | ✅ | [Robot en Markdown wisselen](openspec/changes/archive/2026-12-31-convert-robot-markdown/proposal.md) | Samen met 8b. Eén opdracht voor `.robot` en `.robot.md` met diff, bevestiging en exact herstel. Bewaar handgeschreven Markdown en blokkeer verlies. |
| 8b | ✅ | [Instelbare presentatie](openspec/changes/archive/2026-12-31-convert-robot-markdown/design.md) | Kies koppen en zichtbaarheid per onderdeel. Verberg bijvoorbeeld Settings via HTML-commentaar. Teststappen en `[Documentation]` blijven Robot-code. |
| 8c | ☐ | Mappen inclusief submappen converteren | Eigen vervolg na 8a en 8b. Onderzoek selectie via de VS Code Explorer, richting per opdracht, recursie, conflicten, gezamenlijke preview en herstel bij gedeeltelijke fouten. |
| 8d | ☐ | Editorhulp in `.robot.md` | Eigen vervolg na 8a en 8b. Onderzoek met RobotCode hoe importcontrole, Quick Fix, Fix All en IntelliSense binnen Robot-blokken werken zonder omliggende Markdown te wijzigen. |
| 9 | ☐ | IntelliSense voor dynamische named arguments | Onderzoek hoe ondersteunde keys van `&{kwargs}` betrouwbaar en contextbewust als `key=` kunnen worden voorgesteld, aanvullend op RobotCode. |
| 10 | ☐ | Mermaid-stroomdiagram per testcase | Toon elke stap in volgorde en werk geneste user keywords uit tot de concrete aanroepen van BuiltIn en andere libraries. Onderzoek hoe setup, teardown, vertakkingen en lussen zichtbaar blijven. Onderscheid mogelijke paden uit de broncode van werkelijk uitgevoerde stappen uit `output.xml`. |
| 11a | ✅ | [Mermaid-projectoverzicht](openspec/changes/archive/2026-12-31-map-suite-dependencies/proposal.md) | Toon standaard alle suites en resources van één workspacefolder met hun directe imports. Maak indirecte paden, gedeelde bronnen, cycli en onopgeloste imports herkenbaar. |
| 11b | ✅ | [Impactanalyse](openspec/changes/archive/2026-12-31-trace-import-impact/proposal.md) | Volg imports in beide richtingen vanuit het actieve bestand, een selectie, een map met submappen of een library. Tel iedere betrokken suite één keer. |
| 11c | ✅ | [Mogelijk ongebruikte imports en resources](openspec/changes/archive/2026-12-31-highlight-unused-dependencies/proposal.md) | Markeer imports zonder gevonden gebruik en resources zonder bekend pad vanaf een suite afzonderlijk. Maak onzekerheid zichtbaar. |
| 11d | ✅ | [Interactief diagram en Markdown-export](openspec/changes/archive/2026-12-31-explore-dependency-diagrams/proposal.md) | Open een lokaal VS Code-tabblad met zoom, verschuiven, filters, in- en uitklappen, padmarkering en bronnavigatie. Exporteer de gekozen weergave als Mermaid-Markdown. |
| 12 | ✅ | [Gedeelde Python-kern voor extensie en CLI](openspec/changes/archive/2026-12-31-share-python-core/proposal.md) | [Implementatie en vergelijking](docs/research/shared-core.md) vóór 8 en 11. [CLI en CI](docs/user/cli.md) gebruiken dezelfde kern als de editor. |
| 13 | ☐ | [Inzicht in code, keywords en testcases](#inzicht-in-code-keywords-en-testcases) | Maak herkomst, gebruik en gevolgen van wijzigingen controleerbaar voor ontwikkelaars en als basis voor toekomstige AI-besluiten. |
| 14 | ☐ | Dubbele code vinden | Onderzoek identieke en bijna gelijke reeksen stappen in keywords en testcases, ook over bestanden heen. Toon de vindplaatsen naast elkaar en maak verschillen in argumenten zichtbaar. Vergelijk eerst met RobotCode en Robocop. |
| 15 | ☐ | Inzicht in SQL- en databestanden | Breng verwijzingen naar SQL-scripts, CSV, JSON, XML en andere testdata in kaart. Toon welke keywords en testcases elk bestand gebruiken, waar verwijzingen ontbreken en welke paden dynamisch zijn. |
| 16 | ☐ | Onveilig opgeslagen inloggegevens herkennen | Onderzoek lokale controles op bijvoorbeeld wachtwoorden, tokens en sleutels in broncode, configuratie en testdata. Meld locatie en risico zonder geheime waarden in uitvoer, logs of AI-context op te nemen. |
| 17 | ☐ | Ongebruikte libraries in `pyproject.toml` | Vergelijk gedeclareerde pakketten en libraryconfiguratie met directe en indirecte imports. Houd rekening met afwijkende importnamen, dynamisch gebruik en ontwikkelhulpmiddelen. Meld vermoedens met onderbouwing en laat het manifest intact. Vergelijk met [robotframework-find-unused](https://github.com/Lakitna/robotframework-find-unused). |
| 18 | ☐ | Insights-overzicht in de VS Code-extensie | Bundel de inzichten uit items 13–17 in één overzicht. Onderzoek filters per type bevinding, doorklikken naar de bron en zichtbaarheid van de laatste analyse en eventuele beperkingen. Houd gevoelige waarden buiten beeld. |
| 19 | ☐ | [Publiceren op PyPI](#publicatie-van-de-alpha) | Bereid de Python-alpha voor en publiceer het geteste wheel en bronpakket volgens 13a–13i. |
| 20 | ☐ | [CLI installeren in de testomgeving](#publicatie-van-de-alpha) | Controleer de installatie vanaf PyPI en vergelijk CLI en editor volgens stap 14. |
| 21 | ☐ | [Publiceren in de VS Code Marketplace](#publicatie-van-de-alpha) | Test en publiceer de pre-release en verzamel feedback volgens 15a–15d. |
| 22 | ☐ | [Keyword Explorer](openspec/changes/add-keyword-explorer/proposal.md) | Zoek met `robotclaude keywords` of in de zijbalk op keyword. Bekijk bronnen, installatiestatus en problemen per bestand. Behoud JSON voor scripts. |
| 23 | ☐ | Geanimeerd Mermaid-rapport in HTML | Exporteer de afhankelijkheidsgraaf als zelfstandig, interactief HTML-rapport met animaties. Laat gebruikers mappen en resources tonen of verbergen en van detailniveau wisselen. Behoud de Markdown- en MMD-export. |
| 23a | ☐ | Live viewer in VS Code | Werk het diagram bij als de broncode verandert. Markeer welke bestanden in VS Code openstaan en welk bestand actief is. |
| 23b | ☐ | Vanuit het diagram naar de bron | Klik in de viewer op een bestand, keyword, testcase of import om het juiste bestand op de bijbehorende regel en kolom te openen. |
| 23c | ☐ | Fouten en waarschuwingen in het diagram | Toon actuele fouten en waarschuwingen bij suites, testcases, keywords en imports. Laat de gebruiker vanuit een melding naar de exacte bronlocatie springen. |
| 23d | ☐ | Standaarduitvoermap voor grafen | Wijzig de standaardmap van `.graphs` naar `.rfinsights`. Behoud expliciet ingestelde uitvoermappen. |
| 24 | ☐ | Call graph | Onderzoek welke keywords een testcase of keyword aanroept. Vergelijk met RobotCode en laat zien hoe je vanaf één testcase de aanroepen door resources tot aan librarykeywords kunt volgen. |
| 25 | ☐ | Configuratie herstructureren | Groepeer de [instellingen](docs/user/configuration.md) per functie en maak namen, standaardwaarden en toelichtingen consistent. Onderzoek hoe bestaande gebruikers hun instellingen bij een herindeling behouden. |
| 26 | ☐ | Bestanden die keywords gebruiken | Onderzoek hoe de afhankelijkheidsgraaf bestanden zoals SQL-scripts kan tonen die keywords via een bestandspad gebruiken. Onderscheid deze verwijzingen van imports en onderzoek wat bij variabele paden betrouwbaar te bepalen is zonder projectcode uit te voeren. |
| 27 | ☐ | Applicatielandschap uit tests verkennen | Onderzoek hoe API-aanroepen, databaseverbindingen en websitebezoeken in suites en keywords een diagram van de geteste applicaties en diensten kunnen opleveren. Onderscheid aantoonbare testrelaties van vermoedelijke systeemkoppelingen. Verken herkenning van dynamische adressen en groepering per omgeving zonder systemen te benaderen of geheimen en verbindingsgegevens te tonen. |

Voor mogelijkheid 5 is de [importcontrole](openspec/changes/archive/2026-12-31-inspect-unused-imports/proposal.md) afgerond en [getest](docs/research/import-usage.md). Deze uitbreiding valt buiten de uitvoeringsreeks 00–06. De importcontrole in 0.6.0 staat standaard uit. Zie [configuratie](docs/user/configuration.md#importcontrole-vanaf-060). Andere uitbreidingen krijgen een eigen change zodra gedrag en risico's voldoende duidelijk zijn.

### Uitzonderingen en verwijderen bij importcontrole

**5a · Getest in 0.14.0.** Met de importcontrole aan bepaalt `robotclaude.unusedImports.autoRemove` wanneer ongebruikte Resource- en Library-regels verdwijnen. Kies `off` (standaard), `immediate` na de laatste aanroep, `onAutoSave` of `onManualSave`. Indirect en onzeker gebruik blijven beschermd.

De commentaarregel `# robotclaude.unusedImports.autoRemove: off` voorkomt verwijdering en meldingen voor uitsluitend de import direct eronder. Automatische bewerkingen vereisen geen bevestiging en zijn samen met één Undo te herstellen. Sinds 0.15.0 verwijdert de handmatige actie de gekozen regel direct. Zie [ontwerp](openspec/changes/archive/2026-12-31-auto-remove-unused-imports/design.md) en [taken](openspec/changes/archive/2026-12-31-auto-remove-unused-imports/tasks.md).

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

### Inzicht in code, keywords en testcases

**Item 13** · Onderzoek welke informatie een ontwikkelaar of AI nodig heeft om een wijziging te beoordelen, bijvoorbeeld welke tests na een aanpassing aan een gedeeld keyword opnieuw moeten draaien.

- Verbind definities met aanroepen, argumenten, geneste keywords, setup, teardown en betrokken testcases. Geef bij elk inzicht de bronlocatie en het gevolgde pad.
- Onderscheid statisch mogelijke paden van werkelijk uitgevoerde stappen en resultaten uit een beschikbaar `output.xml`. Markeer ontbrekende gegevens, ambiguïteit en verouderde resultaten.
- Onderzoek een gestructureerde lokale uitvoer waarmee een AI een besluit kan onderbouwen. Maak zichtbaar welke feiten het besluit ondersteunen, wat onzeker blijft en wanneer een menselijke keuze nodig is.

Hergebruik RobotCode en de gedeelde kern. Beoordeel met voorbeeldprojecten of de onderbouwing klopt. Beslis apart over gegevensdeling, modelgebruik en de bevoegdheid om wijzigingen toe te passen.

## Projectafspraken

Gebruik de projectlokale OpenSpec-CLI via `npx --no-install openspec`. Houd ontwikkelskills in `.agents/skills/` en houd runtime-AI daarvan gescheiden. Leg beslissingen en bewijs bij de betreffende change vast. Vink taken alleen af na uitvoering. Wijzig bestaande hoofdscenario's uitsluitend via de OpenSpec-workflow.
