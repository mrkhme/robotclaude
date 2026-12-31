# Migratie van 0.7.0 naar de gedeelde kern

## Context

De [proef met RobotCode](../../../../docs/research/robotcode-compatibility.md) onderbouwt de lokale index voor 2.9.0. De lokale CLI-installatie toont alleen config en profiles. Herhaal de vergelijking met de optionele analyse in een geïsoleerde omgeving. Neem geen functionaliteit over op basis van de beperkte installatie.

De huidige extensie registreert acties in `src/extension.ts`. `review.ts` combineert editorbuffers en schijf, `usage.ts` rekent gebruik uit en `workspace.ts` beheert per map een catalogus. De [catalogusspecificatie](../../../specs/keyword-catalog/spec.md) verbiedt nog alle Python-uitvoering. De delta beperkt de uitzondering tot de vertrouwde kern. De [pakketafspraak](../../../specs/development-environment/spec.md) blijft gelden.

## Goals / Non-Goals

**Doel** is één implementeerbare migratie met behoud van de bestaande gebruikershandelingen. De CLI biedt eerst reproductie van importcontrole. De overige bestaande editorfuncties gebruiken dezelfde kern zodra ze aanvullende domeinlogica nodig hebben.

**Buiten bereik** vallen autonoom herstellen in CI, nieuwe diagnoses, publicatie, runtime-AI, de conversie van item 8 en de diagrammen van 10 en 11. Laat de providerproef van 06 gesloten voor echte aanvragen.

## Decisions

### 1. Meet overlap vóór iedere migratie

Maak per gedrag en interface een vergelijking met een vastgelegde RobotCode-versie, geïnstalleerde onderdelen, publiek aanroeppunt, fixture en resultaat. Onderzoek ook het onderscheid tussen een ongebruikt keyword en een ongebruikte import. Een verwijzing volstaat wanneer RobotCode al de volledige behoefte dekt. Vereist een bestaande RobotClaude-actie integratie die niet publiek beschikbaar is, leg het conflict voor en blokkeer alleen die migratiestap. Bouw geen kopie als terugval. Test de optionele analyse alleen op vertrouwde fixtures. Roep geen externe analyse aan die willekeurige projectcode kan uitvoeren tijdens een alleen-lezen controle.

### 2. Eén pakket met twee ingangen

Bouw uit dezelfde bronnen een wheel met Python-module `robotclaude` en consolecommando `robotclaude`. De CLI roept functies direct aan. De extensie gebruikt een lokaal, langlevend proces van dezelfde pakketversie per vertrouwde workspacefolder. Een nieuw proces per toetsaanslag zou opstartkosten herhalen. Vermijd een luisterende netwerkpoort en parsing van menselijke CLI-uitvoer.

| Onderdeel | Verantwoordelijkheid na migratie |
| --- | --- |
| RobotCode | Eigen diagnostiek, bestaande acties en aanvullen van zichtbare definities |
| Python-kern | Aanvullende regels uit usage, source, library, search, cell, prefix, plan en batch voor zover bewezen nodig |
| CLI | Argumenten, schijf als invoer, tekst, JSON en processtatus |
| VS Code | Buffers en gebeurtenissen, koppeling met actuele diagnoses, selectie, diff, status, bewerkingen en Undo |

Gebruik regelgescheiden JSON via stdin en stdout met protocolversie, aanvraagnummer en bronrevisie. Houd procesmeldingen apart. Controleer bij de start pakket- en protocolversie. Stuur na de beginsituatie alleen gewijzigde buffers of verwijderingen. Herbouw de toestand na herstart. Beperk wachttijd en berichtgrootte, annuleer achterhaalde aanvragen en ruim processen op bij sluiten of verwijderen van een map. Valideer doeldocument, revisie, diagnose en bereiken opnieuw vóór toepassing. Test UTF-16-posities met emoji en CRLF.

### 3. Dezelfde invoer geeft hetzelfde resultaat

Gebruik een gedeelde inventaris met relatieve paden, uitsluitingen uit `src/workspace.ts` en bestanden binnen de echte projectroot. Weiger padontsnapping via symlinks en junctions. Sorteer stabiel. Laat gewijzigde editorbuffers tijdelijk voorgaan op schijf. Behandel ontbrekende bronnen, ongeldige catalogi en `.robot.md` als expliciete beperkingen, ook bij nul bevindingen. Houd de importcontrole in de editor standaard uit.

Lees optionele `[tool.robotclaude]`-waarden uit `pyproject.toml` in de gekozen hoofdmap. Begin met `libraries` in de bestaande vorm. Gebruik standaardwaarden, daarna projectwaarden, daarna alleen expliciet ingestelde editorwaarden. Onderscheid een expliciete lege lijst van een standaardwaarde. Toon verschillen in de status en documenteer hoe teams dezelfde instellingen verkrijgen. Wijzig geen configuratie tijdens analyse.

### 4. Terminal en CI

`robotclaude check imports .` toont bevindingen met bron en regel. `robotclaude check imports . --format json` geeft schema 1. Bijvoorbeeld bij een volledige controle zonder bevindingen:

```json
{"schemaVersion":1,"complete":true,"findings":[],"errors":[]}
```

Gebruik voor bevindingen `path` met voorwaartse schuine strepen, `line` vanaf één, `kind` (`no_usage_found` of `unknown`), importidentiteit en reden bij onzekerheid. Sorteer op pad, regel en soort. Vermijd absolute lokale paden, volledige bronregels en willekeurige libraryargumenten in uitvoer. Geef fouten met code, relatieve locatie waar beschikbaar en uitleg. Een ongeldige map of lege selectie mag niet groen worden. Exit 2 heeft voorrang op 1 en 0. Houd menselijke waarschuwingen uit JSON. De contractspecificatie staat in [import-check-cli](specs/import-check-cli/spec.md).

### 5. Installatie, isolatie en terugweg

Behoud de kleine VSIX en de bestaande pakketcontrole. Lever een apart lokaal installatiepakket met gecontroleerde interpreter, wheel en vergrendelde afhankelijkheden voor de geteste Windows-architectuur. Controleer herkomst, licenties en hashes tegen een manifest uit de vertrouwde build. De extensie vraagt expliciet om inrichting en beheert de omgeving in eigen versiegebonden opslag buiten de workspace. Geen stille downloads of gebruik van een projectinterpreter. Gebruik absolute paden, geïsoleerde Python-start en een werkmap buiten het project. Negeer Python-zoekpaden uit de omgeving. Houd ontwikkeling in `.venv` gescheiden van distributie.

Controleer kandidaatversies in een nieuwe map met een lokale proef vóór activering. Bij uitval blijft status beschikbaar met hersteladvies. Schakel geen oude analyse in onder een incompatibele extensie. Bewaar de oude VSIX met eigen profiel en herstel de combinatie als geheel. Gebruik dezelfde wheel voor de CLI in een schone testomgeving zonder Node of VS Code.

## Risks / Trade-offs

- Andere uitkomsten door nieuwe parser of bereik → vergelijk per fixture met 0.7.0 en verklaar verschillen. Stop bij onverklaarde regressies.
- Interactieve vertraging → meet op dezelfde host koude start en ten minste 30 warme aanvragen per route op dezelfde kleine en grote fixture. Leg vóór migratie per route een acceptatiegrens vast op basis van de nulmeting. Rapporteer mediaan, p95, time-outs en geheugengebruik. Geen omschakeling bij overschrijding.
- Oude instructies na migratie → toets bestaande voorbeelden letterlijk in een schoon profiel. Houd historische metingen versiegebonden. Controleer ook externe verwijzingen naar oude modules in de lokale AI-proef en ontwikkelscripts.

## Migration Plan

Volg [de taken](tasks.md) in volgorde. Laat tussentijdse commits werkend en activeer de nieuwe route pas na vergelijking. Verwijder daarna dubbele productiecode. Sluit de change pas na documentatiemigratie, een volledige pakketproef en herstart via `Start.cmd`. Laat item 8 en de keten 11a–11d wachten op dit bewijs. Bij blokkade blijft 0.7.0 beschikbaar en beschrijft het onderzoeksverslag de laatst geslaagde stap en de eerstvolgende proef.
