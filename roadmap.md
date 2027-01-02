# RobotClaude | Roadmap

**Eerstvolgende stap · 13a** — Onderzoek hoe de CLI in een eigen omgeving met bestaande Robot Framework-projecten werkt. De [versieproef](docs/research/version-compatibility.md) liet bij installatie in dezelfde omgeving conflicten zien met RF 7.3.2 en 7.4.2. Het wheel vereist 7.5.1.

**Lokaal getest tot en met [0.20.0](docs/research/project-graph.md#pakketproef-0200).** De [alpha](#publicatie-van-de-alpha) is nog niet gepubliceerd. Zie ook de [ideeën per thema](#na-de-mvp), [afgeronde mijlpalen](#afgeronde-mijlpalen) en [MVP-acceptatie](#acceptatie-van-de-mvp).

## Doel

RobotClaude is een zelfstandig Python-product. Elke zelfstandige functie komt eerst beschikbaar via de CLI. De VS Code-extensie gebruikt dezelfde Python-logica.

Een Robot Framework-ontwikkelaar kan een bestaand keyword gebruiken zonder eerst uit te zoeken welk bestand of welke library het levert. RobotClaude vult RobotCode aan. Het laat de ontwikkelaar kiezen welke bron wordt geïmporteerd en wijzigt alleen het actieve document. Alle kernfuncties werken lokaal, zonder model, API-sleutel of account.

## Uitvoeringsvolgorde

Volg de stapnummers. Itemnummers verwijzen naar de oorspronkelijke ideeën en bepalen geen prioriteit. Controleer bij hervatten [AGENTS.md](AGENTS.md), de actieve taken, het archief en het bewijs. ☐ open · ◐ deels uitgevoerd · ✅ afgerond.

### Vervolg na 0.14.0

| Stap | Status | Item | Resultaat |
| --- | :---: | --- | --- |
| 13 | ◐ | 19 | [13a–13i](#publicatie-van-de-alpha) · Bereid de Python-alpha voor en publiceer de geteste pakketten op PyPI. |
| 14 | ☐ | 20 | [Installatieproef](#publicatie-van-de-alpha) · Installeer vanaf PyPI in een schone omgeving en vergelijk CLI en editor. |
| 15 | ☐ | 21 | [15a–15d](#publicatie-van-de-alpha) · Test de VSIX, publiceer een Marketplace-pre-release en verzamel feedback. |
| 16 | ☐ | 4 en 22 | [Keyword Explorer](openspec/changes/add-keyword-explorer/proposal.md) · Lever eerst `robotclaude keywords` met zoeken en bronstatus per bestand, daarna de zijbalk met filters en importacties. Behoud [catalog als JSON](docs/user/cli.md). [Alle zeven taken](openspec/changes/add-keyword-explorer/tasks.md) staan open. |

De geplande Explorer toont importkeuzes voor het actieve bestand. Of daarnaast een projectbrede zoekfunctie uit item 4 nodig is, blijft open. Vergelijk die eerst met RobotCode.

**Apart besluit voor 06** · De [lokale vergelijking](docs/research/ai-evaluation.md) van vergelijkbare namen uit item 4 en de testdubbel zijn afgerond. De [providerproef](openspec/changes/suggest-keywords-with-ai/tasks.md) blijft buiten de MVP en de alpha-planning. Hervat alleen na een afzonderlijk besluit over provider, kosten en goedgekeurde testdata. Herhaal dan eerst de lokale meting met de actuele kern.

### Publicatie van de alpha

Begin met de zelfstandige Python-CLI. De eerste testgroep is klein, maar de pakketten op PyPI en de Marketplace zijn openbaar. Leg vóór elke publicatie vast welke bestanden en versie zijn goedgekeurd. Plan het resterende werk in OpenSpec. Het [versieonderzoek](openspec/changes/archive/2027-01-01-investigate-version-compatibility/tasks.md) is afgerond. Stap 15a vereist de definitieve kandidaat.

| Stap | Klaar | Onderdeel | Wanneer gereed |
| --- | :---: | --- | --- |
| 13a | ◐ | Installatie en compatibiliteit | De [zelfstandige venv-proef](docs/research/python-product.md) is geslaagd. Test nog via pipx. Bepaal de ondersteunde Python-versies en test projecten met RF 7.3.2, 7.4.2 en 7.5.1 naast de geïsoleerde kern. Controleer librarydetectie, keywordcatalogus en Markdown. Leg beperkingen vast en toon aan dat projectpakketten en lockfiles gelijk blijven. |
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

## Na de MVP

Deze ideeën hebben nog geen uitvoeringsvolgorde. Items 4, 19–22 staan bij de [geplande stappen](#vervolg-na-0140). Bij gedeeltelijk gerealiseerde ideeën staat hier alleen het vervolg.

### Imports en instellingen

| Item | Onderwerp | Wat staat nog open? |
| --- | --- | --- |
| 1b | Optioneel uitgebreid overzicht voor Fix All | Beoordeel met de bestaande Fix All-acties of grote suites een apart selectietabblad nodig hebben. Werk in een eigen change filteren, bronkeuzes en behoud van de Quick Pick-selectie uit. |
| 2 | Ontbrekende imports automatisch toevoegen bij opslaan of na een typestop | Alleen opt-in. Eerst aantonen dat onvolledige invoer en conflicten nooit tot ongewenste imports leiden. |
| 3 | Robot-syntax en librarydetectie | Kies per extra syntaxvorm eigen fixtures. Onderzoek eventueel MQ naast de [bestaande catalogus](docs/user/configuration.md). |
| 5 | Imports organiseren | Bewaak indirect gebruik, initialisatie en importvolgorde. Padherstel, afhankelijkheden en verwijderen zijn al opgeleverd. |
| 6 | Sneltoets voor Quick Fix | [Ctrl+.](docs/user/auto-import.md) werkt al. Controleer hoe gebruikers de toets aanpassen en leg conflicten uit. |
| 25 | Configuratie herstructureren | Groepeer de [instellingen](docs/user/configuration.md) per functie en maak namen, standaardwaarden en toelichtingen consistent. Onderzoek hoe bestaande gebruikers hun instellingen bij een herindeling behouden. |

**Later apart beslissen over installatie en synchronisatie.** De [vijf importstappen](#importreeks-na-090) laten dependencies, lockfiles en Python-omgevingen intact. Onderzoek voor een eventuele vervolgchange hoe de gebruiker interpreter, pakketbeheerder en configuratie kiest, ook bij meerdere omgevingen of zonder projectmanifest. Onderzoek bijvoorbeeld of de gebruiker libraries uit PyPI kan kiezen, de wijzigingen in `pyproject.toml` kan controleren en daarna met uv kan synchroniseren. Veronderstel geen `.venv`, uv of `pyproject.toml`. Beslis vooraf over de projectafspraken, toestemming, netwerkverkeer, initialisatie en herstel bij fouten.

### Keywords en Markdown

| Item | Onderwerp | Wat staat nog open? |
| --- | --- | --- |
| 7 | Imperatieven voor keywordnamen | Onderzoek een configureerbare lijst met suggesties zoals Open, Verifieer en Sluit via een sneltoets en een afzonderlijk instelbare melding bij namen die niet aan de conventie voldoen. |
| 9 | [Dynamische named arguments](#dynamische-named-arguments) | Onderzoek hoe ondersteunde keys van `&{kwargs}` betrouwbaar en contextbewust als `key=` kunnen worden voorgesteld, aanvullend op RobotCode. |
| 8c | Mappen inclusief submappen converteren | Eigen vervolg na 8a en 8b. Onderzoek selectie via de VS Code Explorer, richting per opdracht, recursie, conflicten, gezamenlijke preview en herstel bij gedeeltelijke fouten. |
| 8d | Editorhulp in `.robot.md` | Eigen vervolg na 8a en 8b. Onderzoek met RobotCode hoe importcontrole, Quick Fix, Fix All en IntelliSense binnen Robot-blokken werken zonder omliggende Markdown te wijzigen. |

#### Dynamische named arguments

Bij een keyword met `[Arguments]    &{gegevens}` kan statische analyse van bijvoorbeeld `${gegevens}[bsn]`, `${gegevens}[werkgever]` en `${gegevens}[contracturen]` bij de aanroep de suggesties `bsn=`, `werkgever=` en `contracturen=` opleveren. Zo hoeft een tester de implementatie of documentatie niet eerst te raadplegen.

Onderzoek ook dictionary-operaties zoals `Get From Dictionary`, dictionary unpacking en keys die aan onderliggende keywords worden doorgegeven. Bepaal of verplichte en optionele keys, standaardwaarden, datatypes en documentatie betrouwbaar kunnen worden afgeleid of via een optioneel expliciet dictionary-schema kunnen worden opgegeven. Onderzoek argumentvalidatie en waarschuwingen voor onbekende keys alleen waar die betrouwbaar vast te stellen zijn.

### Projectmodel en regressietests

**Verkenningsrichting voor Insights.** Begin bij het projectmodel. Gebruik de bestaande importfuncties en een stroomdiagram van één testcase om te toetsen of dezelfde gegevens voor beide voldoen. Dit verandert de genummerde [uitvoeringsvolgorde](#uitvoeringsvolgorde) niet.

| Item | Onderwerp | Wat staat nog open? |
| --- | --- | --- |
| 28 | Gedeeld projectmodel in Python | Leg per bestand de Robot-syntax, opmaak en bronlocaties vast. Verbind suites, testcases, keywords, argumenten, variabelen, imports, aanroepen en besturingsstructuren over bestanden heen. Onderzoek of de oorspronkelijke Robot-bestanden byte voor byte te reconstrueren zijn, inclusief commentaar, BOM en regeleinden. |
| 28a | Snel bijwerken | Indexeer definities en gebruik. Bewaar van grote gegevensbronnen eerst herkomst en verwijzingen. Bereken na een wijziging alleen de getroffen delen opnieuw en vergelijk met een volledige analyse. Meet starttijd, geheugen en vertraging bij typen voordat we permanente opslag kiezen. |
| 28b | Gedeelde analyse voor CLI en viewer | Lever per selectie gestructureerde resultaten met bronlocaties, gevolgde paden, revisie en onzekerheden. Vergelijk CLI en editor op dezelfde invoer. Houd de actuele bron, uitvoeringen uit `output.xml` en afgeleide inzichten apart. Zie [item 13](#inzicht-in-code-keywords-en-testcases). |
| 29 | Gerichte tests en regressietests | Breng bij de start van item 28 per onderdeel in kaart welke tests het gedrag en de afhankelijke functies afdekken. Test tijdens ontwikkeling gericht. Vergelijk die selectie met de volledige verificatie en beslis later over automatisering. Behoud de volledige verificatie bij afronding en vóór vrijgave. |

**Eerste proef met Robot Framework 7.5.1.** De parser en `model.save()` gaven in het geheugen 11 van de 18 Robot-bestanden uit `examples/` byte voor byte terug. Bij zeven veranderden de regeleinden. Met apart bewaarde regeleinden en BOM kwamen alle 18 overeen. Herhaal dit als regressietest en breid de voorbeelden uit voordat we volledige reconstructie beloven.

Importherstel blijft voorlopig onderdeel van de CLI en de extensie. Test een zuiver visuele wijziging in de viewer gericht. Controleer bij wijzigingen in de gedeelde keywordherkenning ook importvoorstellen, bronkeuze en Undo.

### Grafen en testverloop

| Item | Onderwerp | Wat staat nog open? |
| --- | --- | --- |
| 24 | Call graph | Onderzoek welke keywords een testcase of keyword aanroept. Vergelijk met RobotCode en laat zien hoe je vanaf één testcase de aanroepen door resources tot aan librarykeywords kunt volgen. |
| 10 | Stroomdiagram per testcase | Toon elke stap in volgorde en klap geneste user keywords ter plekke uit tot de concrete aanroepen van BuiltIn en andere libraries. Houd setup, teardown, vertakkingen en lussen zichtbaar. Onderscheid mogelijke paden uit de broncode van werkelijk uitgevoerde stappen uit `output.xml`. |
| 23 | Geanimeerd Mermaid-rapport in HTML | Exporteer de afhankelijkheidsgraaf als zelfstandig, interactief HTML-rapport met animaties. Laat gebruikers mappen en resources tonen of verbergen en van detailniveau wisselen. Behoud de Markdown- en MMD-export. |
| 23a | Live Insights Viewer in VS Code | Open een zelfstandig tabblad naast een suite of resource. Laat de gebruiker diagram, scope en detailniveau kiezen. Verwerk ook onopgeslagen wijzigingen. Behoud scope, uitgeklapte stappen en zoom bij verversen. Markeer open bestanden en het actieve bestand zonder de scope te veranderen. |
| 23b | Vanuit het diagram naar de bron | Klik in de viewer op een bestand, keyword, testcase of import om het juiste bestand op de bijbehorende regel en kolom te openen. |
| 23c | Fouten en waarschuwingen in het diagram | Toon actuele fouten en waarschuwingen bij suites, testcases, keywords en imports. Laat de gebruiker vanuit een melding naar de exacte bronlocatie springen. |
| 23d | Standaarduitvoermap voor grafen | Wijzig de standaardmap van `.graphs` naar `.rfinsights`. Behoud expliciet ingestelde uitvoermappen. |
| 23e | React Flow en Mermaid | Laad React Flow pas bij het openen van de interactieve viewer. Behoud Mermaid als MMD- en Markdown-export uit dezelfde analyse. Meet de laadtijd, het geheugen en de reactiesnelheid bij grote diagrammen en controleer dat importacties de viewer niet laden. |
| 23f | Eén viewer voor browser en VS Code | Onderzoek een lokale Python-opdracht zoals `robotclaude serve-insights` voor de browser. Vergelijk in VS Code het openen van die lokale pagina met dezelfde webinterface via een Webview en het bestaande Python-proces. Toets navigatie naar de bron, buffers, diagnoses, lokale toegang, afsluiten en pakketgrootte. Houd de zelfstandige HTML-export uit item 23 bruikbaar zonder server. |
| 27 | Applicatielandschap uit tests verkennen | Onderzoek hoe API-aanroepen, databaseverbindingen en websitebezoeken in suites en keywords een diagram van de geteste applicaties en diensten kunnen opleveren. Onderscheid aantoonbare testrelaties van vermoedelijke systeemkoppelingen. Verken herkenning van dynamische adressen en groepering per omgeving zonder systemen te benaderen of geheimen en verbindingsgegevens te tonen. |

De [huidige graaf](docs/user/dependencies.md) telt aanroepplaatsen per import. Item 24 onderzoekt welke keywords elkaar aanroepen. Item 10 voegt volgorde en vertakkingen toe. Gebruik dezelfde analyse voor [item 13](#inzicht-in-code-keywords-en-testcases).

### Codekwaliteit, testdata en beveiliging

| Item | Onderwerp | Wat staat nog open? |
| --- | --- | --- |
| 13 | [Inzicht in code, keywords en testcases](#inzicht-in-code-keywords-en-testcases) | Maak herkomst, gebruik en gevolgen van wijzigingen controleerbaar voor ontwikkelaars en als basis voor toekomstige AI-besluiten. |
| 14 | Dubbele code vinden | Gebruik [jscpd](https://jscpd.dev/) voor duplicaatdetectie. Controleer met Robot-voorbeelden hoe identieke stappen en variaties in argumenten worden gerapporteerd. Koppel de vindplaatsen aan testcases en keywords. Hergebruik voor codekwaliteit bestaande controles van RobotCode en Robocop. |
| 15 en 26 | SQL en testdata | Toon welke keywords en testcases SQL, CSV, JSON, XML en andere bestanden gebruiken. Onderscheid bestandspaden van imports in de graaf. Markeer ontbrekende en dynamische paden zonder projectcode uit te voeren. |
| 16 | Onveilig opgeslagen inloggegevens herkennen | Onderzoek lokale controles op bijvoorbeeld wachtwoorden, tokens en sleutels in broncode, configuratie en testdata. Meld locatie en risico zonder geheime waarden in uitvoer, logs of AI-context op te nemen. |
| 17 | Ongebruikte libraries in `pyproject.toml` | Vergelijk gedeclareerde pakketten en libraryconfiguratie met directe en indirecte imports. Houd rekening met afwijkende importnamen, dynamisch gebruik en ontwikkelhulpmiddelen. Meld vermoedens met onderbouwing en laat het manifest intact. Vergelijk met [robotframework-find-unused](https://github.com/Lakitna/robotframework-find-unused). |
| 18 | Insights-overzicht in de VS Code-extensie | Bundel de inzichten uit items 13–17 in één overzicht. Onderzoek filters per type bevinding, doorklikken naar de bron en zichtbaarheid van de laatste analyse en eventuele beperkingen. Houd gevoelige waarden buiten beeld. |
| 18a | Overview (geparkeerd) | Onderzoek later of een aparte startpagina helpt om de opbouw van een Robot Framework-project te begrijpen. De eerste versie van de viewer richt zich op interactieve diagrammen. Aantallen en testrapportage vallen daarbuiten. |

#### Inzicht in code, keywords en testcases

**Item 13** · Onderzoek welke stappen een testcase doorloopt, waar dezelfde keywords terugkomen en welke tests na een aanpassing aan een gedeeld keyword opnieuw moeten draaien.

- Verbind definities met aanroepen, argumenten, geneste keywords, setup, teardown en betrokken testcases. Geef bij elk inzicht de bronlocatie en het gevolgde pad.
- Onderscheid statisch mogelijke paden van werkelijk uitgevoerde stappen en resultaten uit een beschikbaar `output.xml`. Markeer ontbrekende gegevens, ambiguïteit en verouderde resultaten.
- Onderzoek een gestructureerde lokale uitvoer waarmee een AI een besluit kan onderbouwen. Maak zichtbaar welke feiten het besluit ondersteunen, wat onzeker blijft en wanneer een menselijke keuze nodig is.

Hergebruik RobotCode en de gedeelde kern. Beoordeel met voorbeeldprojecten of de onderbouwing klopt. Beslis apart over gegevensdeling, modelgebruik en de bevoegdheid om wijzigingen toe te passen.

### AI na het projectmodel en de viewer

| Item | Onderwerp | Wat staat nog open? |
| --- | --- | --- |
| 30 | Projectconventies en advies | Laat AI uit lokale voorbeelden mogelijke conventies afleiden. Toon voorbeelden en uitzonderingen en laat de gebruiker de conventies bevestigen. Onderzoek advies over keywordnamen, testtitels, het opsplitsen van lange testcases en het herstructureren van code. |
| 30a | Copilot in VS Code | Vergelijk alleen-lezen Python-tools via MCP met extensietools voor actuele editorgegevens en de Language Model API voor een expliciete adviesopdracht. Toets hergebruik buiten VS Code, benodigde configuratie en welke gegevens gedeeld worden. Houd het projectmodel zelfstandig bruikbaar zonder AI. |
| 30b | Semantisch zoeken | Meet of vectoren betere voorbeelden voor naamgeving en hergebruik vinden dan zoeken op tekst en relaties. Beoordeel pas daarna of een vectordatabase nodig is. |

Deze verkenning staat los van [06](openspec/changes/suggest-keywords-with-ai/proposal.md), dat alleen bestaande keywordkandidaten rangschikt. Er is geen toestemming voor modelaanvragen of gegevensoverdracht.

## Afgeronde mijlpalen

De tabellen beschrijven wat destijds is opgeleverd. Zie de [gebruikershandleiding](docs/user/getting-started.md) voor de huidige werking.

### Importreeks na 0.9.0

| Stap | Klaar | OpenSpec-naam | Resultaat |
| --- | :---: | --- | --- |
| 1 | ✅ | [`improve-project-wide-import-discovery`](openspec/changes/archive/2026-12-31-improve-project-wide-import-discovery/proposal.md) | Quick Fix, aanvullen en Fix All vinden bruikbare bronnen op elke diepte, vanuit suites én resources. |
| 2 | ✅ | [`investigate-robotcode-keyword-discovery`](openspec/changes/archive/2026-12-31-investigate-robotcode-keyword-discovery/proposal.md) | Een proef bepaalt welke keywordgegevens RobotCode veilig en betrouwbaar beschikbaar stelt. |
| 3 | ✅ | [`manage-keyword-catalog-automatically`](openspec/changes/archive/2026-12-31-manage-keyword-catalog-automatically/proposal.md) | RobotClaude houdt de standaardkeywords en bekende geïnstalleerde libraries actueel buiten de projectmap. |
| 4 | ✅ | [`repair-imports-by-keyword-usage`](openspec/changes/archive/2026-12-31-repair-imports-by-keyword-usage/proposal.md) | Quick Fix en Fix All herstellen onbekende resourcepaden op basis van de gebruikte keywords. |
| 5 | ✅ | [`discover-external-library-keywords`](openspec/changes/archive/2026-12-31-discover-external-library-keywords/proposal.md) | De gebruiker kan ook keywords van nog niet geïnstalleerde libraries ontdekken en ziet of een import bruikbaar is. |
| 6 | ✅ | [`streamline-import-actions`](openspec/changes/archive/2026-12-31-streamline-import-actions/proposal.md) | Directe importacties, betrouwbare uitzonderingen, gerichte meldingen en externe keywords tijdens typen. [Getest in 0.15.0](docs/research/import-actions.md). |
| 7 | ✅ | [`create-project-dependency-graph`](openspec/changes/archive/2026-12-31-create-project-dependency-graph/proposal.md) | [Create dependency graph](docs/user/dependencies.md) schrijft het hele project naar Markdown met Mermaid. |
| 8 | ✅ | [`stabilize-import-workflow`](openspec/changes/archive/2026-12-31-stabilize-import-workflow/proposal.md) | Importherstel, catalogus, Undo, diagram en uitgebreide demo. [Pakketproef 0.17.0](docs/research/import-workflow.md). |
| 9 | ✅ | [`make-python-primary` · fase 1](openspec/changes/archive/2027-01-01-make-python-primary/tasks.md) | Inventariseer de functies en scheid Python en VS Code in één repository. Bouw wheel en VSIX afzonderlijk. |
| 10 | ✅ | [`make-python-primary` · fase 2](openspec/changes/archive/2027-01-01-make-python-primary/proposal.md) | Maak de bestaande zelfstandige functies beschikbaar via de Python-CLI en test zonder editor. |
| 11 | ✅ | [`make-python-primary` · fase 3](openspec/changes/archive/2027-01-01-make-python-primary/design.md) | Beperk VS Code tot clienttaken. Vergelijk beide routes en test `robotclaude` zonder pad in de lokale demoterminal vóór en na herstart. |
| 12 | ✅ | [`unify-import-fixes`](openspec/changes/archive/2027-01-01-unify-import-fixes/proposal.md) | Vier Fix All-opdrachten, eerst via de CLI en daarna in de editor met één Undo. |
| 12a | ✅ | [`enforce-python-client-boundary`](openspec/changes/archive/2027-01-01-enforce-python-client-boundary/proposal.md) | Test het lokale wheel in een project-venv en vergelijk alle vier de herstelvoorstellen met de minimale VS Code-client. |
| — | ✅ | [Voorwaartse deelgrafen](openspec/changes/archive/2027-01-02-improve-dependency-graph/proposal.md) | [0.20.0](docs/research/project-graph.md#pakketproef-0200) · Selectie, diepte, keywordlabels en Markdown- of MMD-export. |

Zie de [pakketproef van stap 8](docs/research/import-workflow.md). Stappen 9–11 vormen [één migratie](docs/research/python-product.md). Zie de pakketproeven voor [stap 12](docs/research/fix-all.md#pakketproef-0190) en [12a](docs/research/python-product.md#pakketproef-0191).

### Na de MVP opgeleverd

| Item | Klaar | Onderdeel | Resultaat |
| --- | :---: | --- | --- |
| 1 | ✅ | [Fix All Missing Imports](openspec/changes/archive/2026-12-31-fix-all-missing-imports/proposal.md) voor geplakte suites | Afgerond in [0.7.0](docs/user/auto-import.md#fix-all-missing-imports). Start via Ctrl+., opdrachtenpalet of het submenu RobotClaude. Vanaf 0.15.0 bij volledige zekerheid direct toepassen, anders eerst Quick Pick. Herstel alle imports met één Undo. |
| 5a | ✅ | [Ongebruikte imports automatisch verwijderen](openspec/changes/archive/2026-12-31-auto-remove-unused-imports/proposal.md) | Getest in 0.14.0. Kies het moment per werkmap en bescherm afzonderlijke imports. |
| 12 | ✅ | [Gedeelde Python-kern voor extensie en CLI](openspec/changes/archive/2026-12-31-share-python-core/proposal.md) | [Implementatie en vergelijking](docs/research/shared-core.md) vóór 8 en 11. [CLI en CI](docs/user/cli.md) gebruiken dezelfde kern als de editor. |
| 8a | ✅ | [Robot en Markdown wisselen](openspec/changes/archive/2026-12-31-convert-robot-markdown/proposal.md) | Samen met 8b. Eén opdracht voor `.robot` en `.robot.md` met diff, bevestiging en exact herstel. Bewaar handgeschreven Markdown en blokkeer verlies. |
| 8b | ✅ | [Instelbare presentatie](openspec/changes/archive/2026-12-31-convert-robot-markdown/design.md) | Kies koppen en zichtbaarheid per onderdeel. Verberg bijvoorbeeld Settings via HTML-commentaar. Teststappen en `[Documentation]` blijven Robot-code. |
| 11a | ✅ | [Mermaid-projectoverzicht](openspec/changes/archive/2026-12-31-map-suite-dependencies/proposal.md) | Toon standaard alle suites en resources van één workspacefolder met hun directe imports. Maak indirecte paden, gedeelde bronnen, cycli en onopgeloste imports herkenbaar. |
| 11b | ✅ | [Impactanalyse](openspec/changes/archive/2026-12-31-trace-import-impact/proposal.md) | Historisch. De omgekeerde zoekopdracht verviel in 0.20.0. |
| 11c | ✅ | [Mogelijk ongebruikte imports en resources](openspec/changes/archive/2026-12-31-highlight-unused-dependencies/proposal.md) | Markeer imports zonder gevonden gebruik en resources zonder bekend pad vanaf een suite afzonderlijk. Maak onzekerheid zichtbaar. |
| 11d | ✅ | [Interactief diagram en Markdown-export](openspec/changes/archive/2026-12-31-explore-dependency-diagrams/proposal.md) | Historisch. De interactieve viewer verviel in 0.16.0. Zie items 23–23c voor het vervolg. |

### Impactanalyse van suiteafhankelijkheden

Sinds 0.20.0 volgt `--dependencies` imports van de importeur naar de bron. Voor gebruikers van een bron volg je binnenkomende pijlen in het [hele project](docs/user/dependencies.md#overstappen-naar-0200). `--impact` is vervallen. Zie de [versiegeschiedenis](CHANGELOG.md) voor de eerdere viewer.

### Uitzonderingen en verwijderen bij importcontrole

De [importcontrole](openspec/changes/archive/2026-12-31-inspect-unused-imports/proposal.md) is [getest](docs/research/import-usage.md) en staat sinds 0.19.0 standaard aan. [Automatisch verwijderen](docs/research/auto-remove.md#pakketproef-0171) blijft standaard uit. Zie de [instellingen](docs/user/configuration.md#importcontrole-vanaf-060).

**5a · Getest in 0.14.0.** Met de importcontrole aan bepaalt `robotclaude.unusedImports.autoRemove` wanneer ongebruikte Resource- en Library-regels verdwijnen. Kies `off` (standaard), `immediate` na de laatste aanroep, `onAutoSave` of `onManualSave`. Indirect en onzeker gebruik blijven beschermd.

De commentaarregel `# robotclaude.unusedImports.autoRemove: off` voorkomt verwijdering en meldingen voor uitsluitend de import direct eronder. Automatische bewerkingen vereisen geen bevestiging en zijn samen met één Undo te herstellen. Sinds 0.15.0 verwijdert de handmatige actie de gekozen regel direct. Zie [ontwerp](openspec/changes/archive/2026-12-31-auto-remove-unused-imports/design.md) en [taken](openspec/changes/archive/2026-12-31-auto-remove-unused-imports/tasks.md).

### Gedeelde kern en testomgeving

Item 12 ging vooraf aan 8 en 11. Zie [de zeven fasen](openspec/changes/archive/2026-12-31-share-python-core/tasks.md), [bewijs voor 0.8.0](docs/research/shared-core.md), [conversie](docs/research/robot-markdown.md) en [diagrammen in 0.9.0](docs/research/dependencies.md). Volg nu [ADR 007](docs/decisions/ADR-007-python-product.md) en de [pakketprocedure](docs/developer/releasing.md).

### Oorspronkelijke reeks 00 t/m 06

00–05 zijn afgerond en [lokaal getest in 0.5.1](docs/research/mvp-0.5.1.md). De oorspronkelijke afbakening hieronder geldt voor die versie.

#### Twee gelijkwaardige routes in de MVP

1. **Na typen of plakken.** Na het kopiëren van een testcase onderstreept RobotCode bijvoorbeeld `Log In As Customer`. Met Ctrl+. kiest de gebruiker `Import Resource · ../resources/auth.resource`. De bestaande aanroep blijft staan. Bij meerdere treffers is elke bron een aparte keuze.
2. **Tijdens typen.** De gebruiker typt `Log In As` in een keywordcel en kiest een suggestie met zichtbaar bronpad. In één bewerking verschijnen de volledige naam en de import. Afbreken verandert niets. Deze route wacht niet op een foutmelding.

Beide routes ondersteunen ook een library uit een lokale catalogus, bijvoorbeeld `Append To List` uit `Collections`. Automatisch betekent voor de MVP dat het accepteren van één actie ook de import regelt. Alleen typen, plakken, opslaan of een diagnose ontvangen verandert de Settings nooit.

#### Bewijs per technische stap

| Nr. | Klaar | Fase en voorstel | Vereist | Bewijs om verder te gaan |
| --- | :---: | --- | --- | --- |
| 00 | ✅ | [Projectdocumentatie](openspec/changes/archive/2026-12-30-establish-project-documentation/proposal.md) | — | Documentatiestructuur en verantwoordelijkheden |
| 01 | ✅ | [Lokale tooling en skills](openspec/changes/archive/2026-12-30-bootstrap-development-environment/proposal.md) | 00 | Schone installatie, F5, tests en lokaal installeerbare VSIX |
| 02 | ✅ | [RobotCode-proef](openspec/changes/archive/2026-12-30-verify-robotcode-integration/proposal.md) | 01 | Metingen in een echte host voor diagnostics, symbolen, completion en herstel na import |
| 03 | ✅ | [Lokale bronnen en importstatus](openspec/changes/archive/2026-12-30-index-keyword-sources/proposal.md) | 02, besluit over brongegevens | Gedeelde index voor resources en expliciet geconfigureerde libraries, met herkomst en conflicten |
| 04 | ✅ | [Importbewerking en Quick Fix](openspec/changes/archive/2026-12-30-add-keyword-import-fixes/proposal.md) | 03 | Gekopieerde aanroep werkt, bestaande opmaak blijft intact, één Undo herstelt het document |
| 05 | ✅ | [Aanvullen inclusief import](openspec/changes/archive/2026-12-31-complete-unimported-keywords/proposal.md) | 03 en de importbewerking uit 04 | Selecteren, annuleren en Undo werken naast RobotCode |
| 06 | ◐ | [Optionele AI-suggesties](openspec/changes/suggest-keywords-with-ai/proposal.md) | Na vrijgave MVP en aparte keuze van model en gegevensbeleid | Alleen op verzoek, aantoonbare meerwaarde boven lokale zoekresultaten, geen autonome edits |

#### Documentatie bij oplevering

00 legt de basis in Markdown. Iedere volgende change levert de bijbehorende gebruikersstappen in `docs/user/`, ontwikkelinformatie in `docs/developer/` en een gecontroleerd voorbeeld. Bewaar metingen in `docs/research/` en blijvende ontwerpbesluiten met afwegingen in `docs/decisions/`. Houd README en CHANGELOG actueel. Controleer de Definition of Done in AGENTS.md vóór afronding.

#### Afbakening van de eerste release

| Gebied | In de MVP | Later of alleen na onderzoek |
| --- | --- | --- |
| Platform | Lokale VS Code Desktop, Windows als eerste testomgeving, samen met RobotCode | Web, SSH, containers en certificering op andere platforms |
| Robot-syntax | Engelstalige secties, spatiegescheiden cellen, gewone statische aanroepen in tests, tasks en user keywords | Pipes, vertaalde secties, templates, BDD-prefixen, embedded arguments, dynamische namen, geneste Run Keyword-aanroepen |
| Bronnen | Lokale `.resource`-bestanden binnen dezelfde workspacefolder, library zonder verplichte constructorargumenten via vooraf gemaakte Libdoc-JSON en expliciete importnaam | Willekeurige Python-omgevingen doorzoeken, dynamische libraries, aliasgeneratie, variabele paden, gedeelde externe mappen |
| Doel | Eén geopend `.robot`- of `.resource`-bestand. Relatief Resource-pad of Library-naam. Settings zo nodig toevoegen | Meerdere bestanden, imports herordenen, verwijderen of bij verplaatsen herschrijven |
| Beslissing | Expliciete bronkeuze, ook bij één treffer. Onzekere importstatus blokkeert onveilige voorstellen | Automatisch bij opslaan of tijdens typen, bulkherstel met preview |
| AI | Projectlokale ontwikkelskills en herbruikbare kandidaatgegevens | AI voor eindgebruikers, providerkeuze, kosten en toestemming |

De librarycatalogus begrenst de eerste versie bewust. Een aanwezige JSON-beschrijving bewijst niet dat de library geïnstalleerd is. Controleer dit in het testproject met de echte interpreter. De extensie installeert zelf geen libraries.

#### Besluit na de technische proef

RobotCode 2.9.0 bevat in de lokaal bekeken broncode de diagnose `robotcode / KeywordNotFound`. De [hostproef](docs/research/robotcode-compatibility.md) bevestigde de diagnose. Workspace Symbols miste gesloten definities en verwees na hernoemen nog naar oude paden. Daarom gebruikt de MVP de lokale index. Gebruik publieke interfaces. Geef de voorkeur aan hergebruik als dekking, actualiteit en bronpad aantoonbaar voldoende zijn. Val anders terug op een lokale index. Blokkeer afhankelijke oplevering als de diagnose of de combinatie van twee edits onbetrouwbaar blijkt. Leg dan eerst een alternatief ter beoordeling voor.

#### Acceptatie van de MVP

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

## Projectafspraken

Gebruik de projectlokale OpenSpec-CLI via `npx --no-install openspec`. Houd ontwikkelskills in `.agents/skills/` en houd runtime-AI daarvan gescheiden. Leg beslissingen en bewijs bij de betreffende change vast. Vink taken alleen af na uitvoering. Wijzig bestaande hoofdscenario's uitsluitend via de OpenSpec-workflow.
