# Tasks

## 1. Lokale basis

- [x] 1.1 Leg Git-, Node-, npm- en VS Code-versies plus bestaande instellingen vast in een lokaal controleverslag. Vergelijk na setup de globale pakketten en het persoonlijke extensieprofiel.
- [x] 1.2 Voeg de Node-devDependencies uit het ontwerp toe en controleer npm ci en npm ls --depth=0 met de bijgewerkte lockfile.
- [x] 1.3 Maak doctor met afzonderlijke controles voor tools en runtimes. Test met ontbrekende Python en controleer de concrete herstelmelding.
- [x] 1.4 Maak setup voor een gecontroleerde runtime, .venv, robotframework en robotcode. Vergelijk de geïnstalleerde versies met de Python-lock na twee runs.
- [x] 1.5 Sluit gegenereerde uitvoer en caches uit en controleer met git check-ignore dat de lockfiles en het skillmanifest beschikbaar blijven.
- [x] 1.6 Documenteer installatie, netwerkvereisten en herstel in README en volg de stappen in een schone kopie met spaties in het pad.

## 2. Projectskills

- [x] 2.1 Inventariseer bestaande OpenSpec-skills en schrijf een herstelprocedure. Controleer dat de CLI na herstel dezelfde projectroot en skills ziet.
- [x] 2.2 Beoordeel robotcode en vscode-ext-commands inclusief scripts, licenties en referenties. Leg per skill een besluit en vaste bronrevisie vast in het manifest.
- [x] 2.3 Beoordeel extension-expert, test-setup, tdd-expert en extension-debugger op conflicten met de gekozen tools. Noteer eventuele uitsluiting of aanpassing per skill.
- [x] 2.4 Installeer alleen goedgekeurde skills onder .agents/skills en controleer na herstart de vindbaarheid in Codex en alle relatieve links.
- [x] 2.5 Leg de lokale commando’s, OpenSpec-werkwijze en skillkeuze vast in AGENTS.md. Controleer dat geen instructie globale installatie vereist.

## 3. Extensie en testhost

- [x] 3.1 Maak manifest, engines.vscode, TypeScript-entrypoint en statuscommando. Verifieer dat de productiebundel laadt met vscode als externe module.
- [x] 3.2 Voeg build, watch, typecheck, lint en format toe. Controleer dat een aangebrachte typefout in een tijdelijke fixture typecheck laat falen.
- [x] 3.3 Voeg F5 en preLaunchTask toe met eigen gebruikersdata en extensiemap. Controleer dat de bestaande Go- en terminalinstellingen ongewijzigd zijn.
- [x] 3.4 Maak een Vitest-rooktest voor de statuslogica en bewijs dat test:unit zonder VS Code draait.
- [x] 3.5 Herstel RobotCode in het testprofiel en start een integratietest met het statuscommando. Controleer de extensieversie binnen de host.
- [x] 3.6 Maak positieve en negatieve Robot-fixtures met resources en Collections. Controleer test:robot op de verwachte dry-run-uitkomsten en documenteer de fixtureindeling.

## 4. Distributie

- [x] 4.1 Koppel verify aan alle vereiste controles. Simuleer één falende stap en controleer de exitcode.
- [x] 4.2 Configureer lokale packaging met een distributielijst en inspecteer het VSIX-archief op ongewenste inhoud.
- [x] 4.3 Installeer de VSIX in een tweede leeg testprofiel, start het statuscommando en herhaal verify na setup zonder netwerk.

## 5. Documentatie en oplevering

- [x] 5.1 Beschrijf in docs/user/installation.md het installeren en verwijderen van de test-VSIX in een apart profiel. Controleer beide met het statuscommando.
- [x] 5.2 Werk docs/developer/development-environment.md, testing.md en debugging.md bij. Volg setup, doctor, F5 en één test vanuit een schone kopie.
- [x] 5.3 Neem RTK en Ponytail op in de skillinventaris. Documenteer in docs/developer/ai-skills.md hoe je de lokale skillbestanden en genegeerde varianten herstelt. Controleer na een clone het verschil tussen de RTK-skill en de optionele executable, inclusief Git-terugval.
- [x] 5.4 Leg in docs/developer/releasing.md versiebeheer, lokale packaging en terugkeer naar de vorige VSIX vast. Controleer de pakketversie zonder te publiceren.
- [x] 5.5 Controleer README.md, beide startpagina’s, CHANGELOG.md onder Unreleased en relevante ADR’s. Volg alle gewijzigde links en noteer bewijs of gemotiveerde uitzonderingen bij de taken.

## Bewijs

Windows x64, Git 2.56.1, Node 26.13.1, npm 11.20.0. Baseline .work/before.txt en after.txt gelijk voor globale npm, extensies en settings. npm ci, ls en setup in pad met spaties, doctor, tweede Python-run (15 pins), ontbrekende interpreter en onjuiste hash getest. git check-ignore sluit caches uit en behoudt locks en skills.json. Nieuw Codex-proces vond 16 skills, hashafwijking en terugval zonder RTK getest. Zie docs/developer/ai-skills.md.

F5-taak en argumenten uit launch.json programmatisch gestart met statusproef in schone kopie. VS Code 1.151.1, Node 24.22.3, RobotCode 2.9.0. Tijdelijke typefout gaf TS2322 en verify exit 2. Na begrenzing Vitest tot test/unit slaagde verify ook met npm offline en PIP_NO_INDEX. Negen dry-runs en Libdoc gelijk. VSIX 0.1.0 vijf bestanden, status vanuit geïnstalleerd pad geslaagd, na uninstall afwezig in lijst. Links OK. Marketplace-terugval niet nodig op deze machine. Volgende stap 02.
