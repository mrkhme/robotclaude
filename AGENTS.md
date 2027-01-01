# RobotClaude | Werkwijze voor agents

## Start van elke sessie

1. Lees [roadmap.md](roadmap.md) en volg de genummerde tabel onder Uitvoeringsvolgorde. De datumvolgorde van OpenSpec geeft geen prioriteit aan.
2. Controleer de werkmap en behoud wijzigingen van de gebruiker. Gebruik `npx --no-install openspec list --json` en `npx --no-install openspec status --change <naam> --json`. Controleer zo nodig ook het archief. De planningsstatus bewijst geen implementatie.
3. Lees voorstel, ontwerp, scenario’s en taken van de gekozen change. Controleer voorgangers en bewijs. Hervat de eerste open taak binnen de opdracht. Meld een blokkade en de ontbrekende beslissing als een voorganger niet geslaagd is.
4. Gebruik de projectlokale OpenSpec-skill die past bij verkennen, voorstellen, bijstellen, uitvoeren of archiveren. Start uitvoering alleen bij een uitvoeringsopdracht. Houd 06 buiten de MVP.
5. Laat voor een volgende chat in de change de actuele taken, testresultaten, open risico’s en eerstvolgende stap achter. Noteer alleen uitgevoerd werk als afgerond.

## Doorlopende uitvoering van de roadmap

Als de gebruiker alle changes in één opdracht wil uitvoeren, geldt de opdracht voor de hele reeks 00 t/m 06. Gebruik deze werkwijze ook bij hervatten na contextcompressie of een onderbreking.

1. Bepaal de eerste onvoltooide stap uit de roadmap, actieve taken, archief en Git. Werk de changes na elkaar af. Geef per stap kort de resultaten door en ga binnen dezelfde opdracht verder zodra de voorwaarden voor de volgende stap zijn vervuld. Een commit of afgeronde change is geen eindpunt van de reeks.
2. Voer per change de toepasselijke OpenSpec-workflows, tests, documentatie, commits, synchronisatie, archivering en pushes uit zoals hieronder beschreven. Werk de actuele status in de roadmap bij. Bij een herstelbare fout onderzoek je de oorzaak en test je opnieuw. Respecteer de beslispunten van 02. Laat bij een echte blokkade afhankelijke taken open en rond onafhankelijk werk af. Noteer de precieze hervatstap.
3. **Stel na 05 de testversie veilig vóór 06.** Bouw de VSIX, test exact dat pakket met RobotCode in een schoon geïsoleerd profiel en controleer de vier combinaties uit de MVP-matrix. Bewaar de geteste VSIX lokaal buiten Git op een versiegebonden pad dat volgende builds en opschoningen ongemoeid laten. Noteer broncommit, SHA-256 en testresultaten. Wijzig het persoonlijke VS Code-profiel niet en publiceer geen release.
4. Lever in docs/user/getting-started.md een korte handmatige test met het concrete testproject, interpreter, catalogusinstelling, Ctrl+., Ctrl+Space, verwachte Settings en Undo. Controleer dat de gebruiker deze stappen na de sessie kan herhalen. Geef bij overdracht het volledige lokale pad naar de VSIX en de startinstructie voor het testprofiel.
5. Voer daarna ook de lokale onderdelen van 06 uit, inclusief de lokale vergelijking en tests met een testdubbel. Houd de geteste MVP beschikbaar. Een opdracht voor alle changes geeft op zichzelf geen toestemming voor echte modelaanvragen, kosten of gegevensoverdracht. Laat taken waarvoor het afzonderlijke providerbesluit of goedgekeurde testdata ontbreken open en meld dit. Archiveer 06 alleen bij volledige afronding.
6. Controleer aan het einde de Git- en OpenSpec-status. Rapporteer welke changes gereed zijn, welke tests daadwerkelijk zijn uitgevoerd, welk pakket getest kan worden en wat nog openstaat. Noem een onvolledig geteste build expliciet een proefversie.

## Architectuur vanaf 0.8.0

Item 12 gaat vooraf aan 8 en 11. Controleer [het bewijs](docs/research/shared-core.md) en [de actieve voorstellen](docs/research/plannen.md). De beperking op Python gold voor de historische MVP. Ondersteund zijn Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. Wijzig de versie tegelijk in package.json, package-lock.json, vscode/package.json, python/pyproject.toml en python/src/robotclaude/__init__.py.

**Bindende architectuurafspraak · [ADR 007](docs/decisions/ADR-007-python-product.md)**
RobotClaude is een zelfstandig Python-product. Houd één repository met twee afzonderlijk te bouwen producten. De [migratie](openspec/changes/archive/2027-01-01-make-python-primary/proposal.md) brengt het wheel en de CLI onder in `python/` en de extensie in `vscode/`. Gebruik python/src/robotclaude, python/tests, vscode/src, vscode/tests en integration-tests vanuit de projectroot.

- Implementeer elke zelfstandige functie eerst in `robotframework-robotclaude`. Lever en test de publieke `robotclaude`-opdracht zonder VS Code vóór de editorintegratie. Dit omvat ook beslisregels, wijzigingsvoorstellen en deelbare uitvoer.
- Test functionele logica met Python-unittests en CLI-gedrag met Python-tests zonder editor. Beperk TypeScript-tests tot clientgedrag zoals menu’s, instellingen, bronkeuze in Quick Pick, buffers en Undo. Test het protocol aan beide kanten en behoud integratietests die CLI en editor op gelijke invoer vergelijken.
- Laat CLI en lokaal proces per vertrouwde map dezelfde Python-functies gebruiken. Behoud `Project.check` voor alleen-lezen importcontrole en `Project.request` voor editorverzoeken. Schrijven vanuit de CLI vereist een expliciete schrijfopdracht en actuele validatie.
- Beperk TypeScript tot editorintegratie, runtimebeheer, presentatie, buffers, publieke diagnoses, gebruikerskeuzes, diff, bewerkingen en Undo. Dupliceer geen functionele logica. Start geen projectcode, laad geen onderzochte libraries en installeer niets in de projectomgeving van de gebruiker. Bewaar de testversie 0.7.0 als geheel.

Na kernwijzigingen bouw je met `npm run wheel`, `npm run runtime` en `npm run build`. Draai `npm run test:python` en `npm run verify`. Volg na `npm run package` de [pakketprocedure](docs/developer/releasing.md) inclusief `pwsh -NoProfile -File scripts/demo.ps1`, de CLI op dezelfde demo, Stop en herstart via Start.cmd. Leg de hashes vast voor VSIX, wheel en runtime. Controleer de [prestatiegrenzen](docs/research/performance.md).

## Projectgrenzen

- Dupliceer nooit functionaliteit van RobotCode. Controleer bij voorstellen, refactors en vóór implementatie de ondersteunde RobotCode-versies, inclusief optionele CLI-onderdelen en editorfuncties. Leg met bron of proef vast wat RobotCode al doet. Hergebruik publieke interfaces of verwijs naar RobotCode. Bouw bij gedeeltelijke overlap uitsluitend het ontbrekende gedrag. Een lokaal ontbrekend pakket of een ontbrekende publieke API rechtvaardigt geen kopie.

- Werk bij voorkeur in het Nederlands. RobotClaude is een Python-product voor Robot Framework met een VS Code-client die naast RobotCode werkt. Beide MVP-routes gebruiken dezelfde lokale bronnen en importregels.
- Installeer projectspecifieke Node-pakketten in deze repo, Python-afhankelijkheden in `.venv` en skills in `.agents/skills`. Wijzig geen globale configuratie of persoonlijk VS Code-profiel. Gebruik de lokale CLI en de scripts die daadwerkelijk in package.json staan.
- Geen modelverkeer voor de MVP. Houd ontwikkelhulpmiddelen buiten de VSIX. Behoud gebruikerswerk, opmaak en Undo. Test met geïsoleerde fixtures.

## Aanwezige skills

- **RTK** · Lees `.agents/skills/rtk/SKILL.md`. Gebruik waar nuttig `rtk git status` en `rtk git diff` voor compacte overzichten. Geef een lokaal uitvoerbaar bestand voorrang, gebruik anders een al aanwezige RTK op PATH of gewone Git. Gebruik de oorspronkelijke opdracht voor JSON, exacte diffs, foutanalyse en schrijfacties. De Go-voorbeelden in de skill horen bij een ander project.
- **Ponytail** · Lees `.agents/skills/ponytail/SKILL.md` bij implementatie, ontwerpkeuzes en reviews. Kies de eenvoudigste volledige oplossing. Gebruik desgewenst de lokale ponytail-review, ponytail-audit of andere passende variant. Behoud tests, foutafhandeling, documentatie en acceptatiecriteria.
- Beide skills zijn lokaal toegevoegd. Controleer aanwezigheid na een clone. Ponytail en de gegenereerde OpenSpec-skills vallen onder .gitignore. Herstel ze volgens de projectinstructies zodra die beschikbaar zijn. Installeer niets globaal als een skill ontbreekt.

## Parallel werken

De gebruiker staat parallel werk met meerdere agents of subagents toe wanneer de omgeving dit ondersteunt en het tijd of kwaliteit oplevert. De hoofdagent kan bijvoorbeeld onafhankelijke fixturetests en documentatiereview verdelen. Werk zelf verder als opsplitsen geen voordeel heeft.

- Geef iedere agent een concrete taak, eigen bestanden, grenzen en een toetsbaar resultaat. Deel geen gelijktijdige schrijfrechten op dezelfde bestanden. Wacht op gedeelde ontwerpbesluiten voordat afhankelijk werk begint.
- Eén coördinator bewaakt de volgorde, beheert gedeelde bestanden zoals tasks.md en de lockfile, beoordeelt de bijdragen en voert de gezamenlijke controles uit. Hanteer voor iedere agent dezelfde projectafspraken en bevoegdheden.

## Git en OpenSpec per mijlpaal

De gebruiker wil dat de coördinator tijdens projectwerk zelfstandig samenhangende resultaten commit en pusht en afgeronde changes synchroniseert en archiveert. Dit geldt ook bij overdracht aan een nieuwe chat. Volg een afwijkende opdracht van de gebruiker. Alleen de coördinator schrijft naar Git en synchroniseert of archiveert OpenSpec.

### Begin en hervatten

Controleer `git status -sb`, de staged diff, de huidige branch en de upstream. Haal de actuele stand op met `git fetch` voor de gekoppelde remote. Is de branch alleen achter en de werkmap schoon, gebruik dan `git merge --ff-only "@{u}"`. Controleer bij hervatten ook of een afgeronde change nog op synchronisatie, archivering of push wacht. Laat andermans wijzigingen en eerder gestagede bestanden intact.

### Commit en push

1. Kies één zelfstandig te beoordelen resultaat per commit, bijvoorbeeld een werkende provider met tests en uitleg, een afzonderlijke bugfix of een afgerond voorstel. Groepeer samenhangende taken. Splits onafhankelijke wijzigingen. Gebruik geen tijdschema, lege commits of losse tussenstanden die de build breken.
2. Werk de bijbehorende taken en bewijsvoering bij. Voer gerichte controles uit en valideer OpenSpec bij wijzigingen aan specs of plannen. Gebruik de volledige beschikbare verificatie vóór afronding van de change. Als een controle faalt, herstel het probleem of laat het betrokken werk open.
3. Stage alleen eigen, bedoelde bestanden of hunks. Controleer `git diff --cached --check` en de volledige `git diff --cached`, inclusief eventuele geheimen of gegenereerde uitvoer. Volg [.github/commit-instructions.md](.github/commit-instructions.md). Beschrijf het effect in het Nederlands.
4. Push na elke afgeronde, gecontroleerde taakgroep en bij sessieoverdracht als er nog gecontroleerde eigen commits klaarstaan. Controleer eerst met fetch en `git log --oneline "@{u}..HEAD"` wat meegaat. Push alleen de huidige branch naar de bijbehorende upstream. Controleer daarna via fetch en `git rev-list --left-right --count "HEAD...@{u}"` dat beide tellingen nul zijn.
5. Bij ontbrekende upstream, onbekende uitgaande commits, uiteenlopende historie, branchbeveiliging of mislukte push, bewaar het werk lokaal en meld de precieze blokkade. Geen force-push, impliciete rebase of omzeiling van controles. Rapporteer commit-ID’s, pushstatus en open werk bij de overdracht.

### Afsluiten van één OpenSpec-change

1. Controleer na elke taakgroep de voortgang. Sluit alleen de betreffende change af zodra alle taken, acceptatiescenario’s en toepasselijke controles uit de Definition of Done gereed zijn. Laat plannen en gedeeltelijke implementaties actief.
2. Gebruik de projectlokale archiefworkflow met de expliciete changenaam. De standaardkeuze van de gebruiker is synchroniseren en daarna archiveren. Vergelijk de delta’s met `openspec/specs/`, gebruik waar nodig `openspec-sync-specs` binnen de archiefworkflow en verifieer de uitkomst. Archiveer een reeds gesynchroniseerde change zonder dubbele toepassing. Bij conflicten of ontbrekend bewijs blijft de change open.
3. Werk na verplaatsing de roadmaplinks en teruglinks bij. Controleer de gewijzigde hoofdstructuur, de archiefmap en alle verwijzingen. Voer `npx --no-install openspec validate --all --strict` opnieuw uit. Commit de bijgewerkte hoofdspecificaties, archiefverplaatsing en links samen als `chore(openspec): archiveer <naam>` en push volgens bovenstaande stappen. Meld de volgende stap in de roadmap.

## Definition of Done

- [ ] Verwijder een functionele TypeScript-test pas nadat de vervangende Python-tests voor dezelfde invoer, verwachte uitkomsten, foutgevallen en grensgevallen zijn geslaagd. Leg per scenario de oude test, de vervanging en het testresultaat vast. Behoud bij gemengde tests de editorcontroles.

- [ ] Elke zelfstandige functie heeft een gedocumenteerde CLI-aanroep en een geslaagde proef zonder VS Code. Vergelijk bij editorintegratie de resultaten op gelijke invoer. Motiveer uitsluitend editorspecifieke interacties. Ontbrekende CLI-dekking blijft open.

- [ ] Voor functionele wijzigingen is de vergelijking met RobotCode vastgelegd in `docs/research/`. Controleer ook bestaande overlap bij een refactor.
- [ ] Lever bij elke functionele oplevering een blijvend beschikbare testomgeving buiten Git in `%USERPROFILE%\RobotClaude-Test\<versie>-<commit>\`. Bescherm eerdere versies. Controleer na afsluiten dat `Start.cmd` de geteste VSIX en RobotCode met eigen profiel, extensiemap en demo opnieuw opent zonder het persoonlijke profiel te wijzigen. Lever de benodigde runtime mee en controleer bij CLI-functionaliteit dezelfde demo ook vanuit de terminal. Vermeld volledig startpad, teststappen en verwacht resultaat in de overdracht en documenteer de proef in `docs/user/getting-started.md`.

- [ ] De afgesproken wijziging werkt binnen de scope. Relevante tests en acceptatiescenario’s zijn uitgevoerd en het resultaat is vastgelegd.
- [ ] Gebruikers kunnen de stappen in `docs/user/` volgen. Ontwikkelaars kunnen de wijziging met `docs/developer/` reproduceren, testen en onderzoeken.
- [ ] README, CHANGELOG, voorbeelden en interne links zijn gecontroleerd en waar nodig bijgewerkt.
- [ ] Blijvende architectuurbesluiten staan met alternatieven en gevolgen in `docs/decisions/`. Onderzoeksbewijs staat in `docs/research/`.
- [ ] De OpenSpec-taken weerspiegelen de werkelijke status. Motiveer wat niet van toepassing is. Laat niet-uitgevoerde controles zichtbaar open. Voer `npx --no-install openspec validate --all --strict` uit.
- [ ] Controleer bij archivering de koppelingen in roadmap.md en de teruglinks vanuit de gearchiveerde change.

## Lokale ontwikkelcommando’s

Voer vanuit de projectroot `npm ci`, `npm run setup` en `npm run doctor` uit. Gebruik `npm run verify` voor controles en `npm run package` voor de lokale VSIX. Gebruik bij een nieuwe sessie `npx --no-install openspec list --json`, daarna de bijbehorende lokale apply-, sync- en archiefskills volgens de roadmap. Alleen de coordinator synchroniseert en archiveert.

Herstel ontbrekende projectskills na npm ci met `node scripts/skills.cjs`. Houd de acht OpenSpec-skills, zeven Ponytail-skills en RTK lokaal. Gebruik voor fixtures de vergrendelde Python-omgeving en voor extensietests de geïsoleerde host. De overige onderzochte skills zijn overgeslagen. Zie [inventaris en herstel](docs/developer/ai-skills.md).
