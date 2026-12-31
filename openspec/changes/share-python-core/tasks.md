# Eén refactorrun voor item 12

Alleen de planning is gereed. Begin met 1.1. De runtime, prestaties, RobotCode-dekking en CLI zijn nog onbewezen. Noteer tijdens uitvoering per fase bewijs, open risico’s en hervatstap in `docs/research/shared-core.md`. Houd de bestaande testversie beschikbaar.

## 1. Leg uitgangssituatie en overlap vast

- [ ] 1.1 Controleer de bewaarde 0.7.0 met `Start.cmd`, hash en broncommit. Herhaal de vier MVP-routes, importcontrole en Fix All. Bewaar verwachte teksten, bevindingen en Undo-resultaten in `docs/research/shared-core.md`.
- [ ] 1.2 Test per ondersteunde RobotCode-versie editor en CLI met en zonder de optionele analyse op vertrouwde fixtures. Noteer per functie publiek aanroeppunt, overlap, bewijs en keuze voor hergebruik, verwijzing of aanvullende logica. Blokkeer onopgeloste overlap.
- [ ] 1.3 Meet koude start en warme respons volgens het ontwerp. Leg fixtures, commando’s, grenswaarden en terugweg vast in `docs/developer/testing.md` en het onderzoeksverslag. Verifieer dat de nulmeting herhaalbaar is.
- [ ] 1.4 Leg de gevolgen voor ADR-001 en ADR-002, alternatieven en beslispunten vast in `docs/decisions/shared-core.md`. Controleer koppelingen naar bewijs en onderscheid historische afspraken van de nieuwe architectuur.

## 2. Maak de gedeelde kern beschikbaar

- [ ] 2.1 Controleer pakket- en commandonaam op conflicten. Bouw lokaal een wheel voor `robotframework-robotclaude` met vergrendelde afhankelijkheden. Installeer vanuit lokale bestanden in een schone omgeving en controleer versies en `robotclaude --help` zonder VS Code.
- [ ] 2.2 Integreer Python-build en tests in setup, doctor en verify. Test een schone installatie, herhaling en ontbrekende afhankelijkheid. Werk `docs/developer/python.md` en `docs/developer/development-environment.md` bij en herhaal de commando’s.
- [ ] 2.3 Implementeer gedeelde configuratie en bestandsinventaris. Test mapisolatie, uitsluitingen, padontsnapping, expliciete lege lijsten, ongeldige TOML en bestaande VS Code-instellingen. Documenteer het Collections-voorbeeld en de voorrang in `docs/user/configuration.md`.
- [ ] 2.4 Migreer de aanvullende importcontrole en catalogusinvoer. Vergelijk met `test/unit/usage.test.ts` en catalogusfixtures voor direct en indirect gebruik, cycli, onbekende bronnen, ongeldige Libdoc en onvolledige dekking. Bewijs dat een testlibrary met bijwerking nooit wordt geladen.

## 3. Lever de alleen-lezen CLI

- [ ] 3.1 Implementeer `robotclaude check imports <map>` en test vanuit een andere werkmap, met spaties en Unicode. Vergelijk tekstlocaties en controleer via bestanden vóór en na dat niets is gewijzigd.
- [ ] 3.2 Test het JSON-contract en exitcodes 0, 1 en 2 met een schoon project, geen gevonden gebruik, onzeker gebruik, gemengde resultaten, lege map, onleesbare suite en ongeldige configuratie. Vergelijk twee runs byte voor byte en controleer scheiding van stdout en stderr.
- [ ] 3.3 Beschrijf installatie, beperkingen, voorbeelden en exitcodes in `docs/user/cli.md`. Leg schema en niet-interactieve CI-proef vast in `docs/developer/testing.md`. Voer de voorbeelden offline uit zonder editor of Node.

## 4. Verbind de extensie met de beheerde omgeving

- [ ] 4.1 Bouw het aparte runtimepakket met gecontroleerde herkomst, licenties en hashes. Test expliciete inrichting, weigering, beschadigde bestanden, mislukte upgrade en herstel buiten het project. Controleer dat globale installatie, projectomgeving en persoonlijk profiel gelijk blijven.
- [ ] 4.2 Test processtart in vertrouwde mappen, versiecontrole, invoergrenzen, time-out, annulering, crash, herstart en opruimen bij afsluiten. Bewijs dat onbetrouwbare projecten en Python-zoekpaden geen projectcode starten. Beschrijf het protocol in `docs/developer/architecture.md`.
- [ ] 4.3 Koppel editorbuffers en gedeelde importcontrole. Test onopgeslagen wijzigingen, verwijderde bestanden, twee workspacefolders, configuratiewisseling, standaard uitgeschakelde controle, verwijderpreview en Undo. Vergelijk na opslaan de uitkomsten met de CLI.
- [ ] 4.4 Werk `docs/user/installation.md` en `docs/user/troubleshooting.md` bij. Herhaal de inrichting zonder ontwikkelmap, controleer status zonder runtime en herstel daarna de passende versie.

## 5. Migreer de overige bestaande editorroutes

- [ ] 5.1 Migreer de resterende catalogus-, zoek- en zichtbaarheidsregels. Test gesloten resources, dubbele namen, indirecte imports, verouderde resultaten en gewijzigde buffers. Werk `docs/developer/fixtures.md` bij met verwachte kandidaten.
- [ ] 5.2 Migreer aanvullende celherkenning en importplanning. Controleer Quick Fix met actuele RobotCode-diagnoses en completion zonder diagnose voor resource en library. Vergelijk volledige documenten inclusief CRLF, emoji en één Undo. Herhaal `docs/user/auto-import.md` en `docs/user/autocomplete.md`.
- [ ] 5.3 Migreer de aanvullende regels voor Fix All. Test bronconflicten, Quick Pick, annuleren, gecombineerde diff, bronwijzigingen en Undo. Herhaal het voorbeeld uit `docs/developer/fix-all.md`.
- [ ] 5.4 Vergelijk alle scenario’s en prestatiemetingen met fase 1. Controleer ontbrekende RobotCode, ontbrekende runtime en ongewijzigde eigen RobotCode-acties. Schakel pas om als alle toepasselijke grenzen zijn gehaald.
- [ ] 5.5 Verwijder vervangen TypeScript-analyse en overbodige afhankelijkheden. Zoek resterende aanroepen in productie, scripts, tests en de lokale proef van 06. Behoud regressiedekking, controleer de testdubbel zonder modelverkeer en voer `npm run verify` uit.

## 6. Migreer roadmap, changes en bestaande documentatie

- [ ] 6.1 Actualiseer `roadmap.md`, `AGENTS.md` en `openspec/config.yaml` met werkelijke status, ondersteunde versies, volgorde, testomgeving en bouwcommando’s. Controleer dat de oude MVP-beperking op Python herkenbaar historisch blijft en item 12 naar het juiste bewijs verwijst.
- [ ] 6.2 Inventariseer opnieuw alle actieve changes en hoofdspecificaties. Controleer per change voorstel, ontwerp, scenario’s en taken. Noteer per onderdeel aangepast of gemotiveerd ongewijzigd in `docs/research/shared-core.md`. Verwerk gewijzigde hoofdvereisten via OpenSpec-delta’s en laat toekomstige taken open.
- [ ] 6.3 Werk 11a bij op de gedeelde scan en vervang het verbod op alle Python-uitvoering door uitsluiting van projectcode. Vervang ook in 11c verwijzingen naar `src/usage.ts`. Controleer 11b en 11d op impactanalyse, procesgrens, tests en afhankelijkheden. Valideer de vier changes afzonderlijk.
- [ ] 6.4 Stem 8a/8b af op de opgeleverde kern, instellingen en CLI. Controleer 06 op vervallen interfaces en behoud het stopbesluit. Actualiseer ook tussentijds toegevoegde plannen. Verifieer voorgangers, links en openstaande taken per change.
- [ ] 6.5 Werk README, CHANGELOG onder Unreleased en bestaande `docs/user/` bij inclusief FAQ, installatie, instellingen, migratie, herstel en voorbeelden. Controleer de complete gebruikersroute in een schoon profiel en vanuit een terminal.
- [ ] 6.6 Werk bestaande `docs/developer/` bij inclusief architectuur, installatie, debugging, RobotCode-integratie, testen, verpakking en OpenSpec-werkwijze. Actualiseer besluiten met verwijzingen naar opvolgers. Behoud historische resultaten en archiefinhoud. Zoek op verouderde paden en runtimeclaims en verifieer links en voorbeelden vanuit een schone ontwikkelomgeving.

## 7. Bewijs de oplevering

- [ ] 7.1 Voer doctor, verify, pakketbouw en `npx --no-install openspec validate --all --strict` uit. Controleer VSIX-inhoud, wheel en afzonderlijke runtime op versies, ongewenste bestanden en ontwikkelafhankelijkheden. Leg broncommit, SHA-256 per pakket en resultaten vast in `docs/research/shared-core.md`.
- [ ] 7.2 Installeer exact die pakketten met RobotCode in een nieuw geïsoleerd profiel buiten Git. Herhaal de acceptatiematrix, CLI-controle, prestatietoets en foutpaden zonder ontwikkelmap. Test terugkeer naar 0.7.0 zonder eerdere versies te wijzigen.
- [ ] 7.3 Bewaar `%USERPROFILE%\RobotClaude-Test\<versie>-<commit>\` met `Start.cmd`, eigen profiel, extensies, runtime, CLI en demo. Sluit alles af, herstart via dubbelklik en herhaal `docs/user/getting-started.md` inclusief CLI-commando en verwachte uitkomst. Vermeld volledige lokale paden en resterende risico’s bij overdracht. Publiceer niets.

## Workflow follow-up

- Synchroniseer en archiveer uitsluitend deze change na alle controles. Actualiseer roadmap en teruglinks, valideer opnieuw en controleer Git en upstream. Laat 8 en 11 actief.
