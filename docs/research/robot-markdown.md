# Proeven met Robot en Markdown

31 december 2026 op Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. De [pakketproef van item 12](shared-core.md) en [plancontrole](plannen.md) vormen de uitgangspositie.

## Afbakening

De opdrachten uit het manifest in `.vscode-test/dev/extensions/d-biehl.robotcode-2.9.0/package.json` bevatten onder meer een documentatieviewer, nieuwe bestanden, notebooks en uitvoering. Herhaal naast deze lijst de [optionele CLI-proef](robotcode-overlap.md) met `robotcode --help`, `robotcode analyze --help` en `robocop list formatters` in `.venv/overlap/Scripts`. Geen van de gecontroleerde opdrachten wisselt één opgeslagen suite bytegetrouw en omkeerbaar tussen Robot en Markdown met behoud van eigen uitleg. RobotCode blijft verantwoordelijk voor de bestaande taalhulp. De renderer voor de weergave is die van VS Code zelf.

## Bestandsproef

In een afzonderlijke host met een kopie van de demo gaf een WorkspaceEdit met `renameFile` en `replace` na opslaan en één Undo het oorspronkelijke pad terug. Op schijf stond nog de gegenereerde Markdown en de editor was gewijzigd. Die variant verviel. Met `createFile` inclusief doelbytes, zonder overschrijven, gevolgd door `deleteFile` binnen dezelfde WorkspaceEdit herstelde één Undo in beide richtingen het oorspronkelijke pad en alle bytes. De doeleditor sloot. De oorspronkelijke suite moet zo nodig opnieuw worden geopend. Een bestaand doel en een ongeldige Windows-bestandsnaam met `?` leverden beide een geweigerde bewerking op. De bron bleef intact. Zie [het besluit en de grenzen van herstel](../decisions/robot-markdown.md).

## Herhaalbare hostcontrole

Voer na het bouwen van wheel, runtime en extensie `npm run test:integration -- --grep Markdown` uit. De drie [hostproeven](../../integration-tests/host/markdown.cjs) slaagden met de ontwikkelbuild 0.9.0.

- Bij `tests/login.robot` met Collections, een relatief Resource-pad, tags en documentatie met vervolg gaf `markdown.api.render` van de ingebouwde VS Code-extensie zichtbare stappen, een inhoudsopgave met anker en de letterlijke naam met sterretjes, ampersand en accent. Collections ontbrak buiten HTML-commentaar. Met expliciet `hideSettings=false` werd Collections zichtbaar.
- Beide relatieve paden stonden in de diff. Annuleren, de tab sluiten, gewijzigde instellingen, een later ontstaan doel en gewijzigde of onopgeslagen invoer verhinderden toepassing. De test controleert de manifestregistratie voor palet en submenu en het ontbreken van een gereserveerde toets.
- Na bevestiging was alleen het doel op schijf en dat bestand was actief. De bytes kwamen overeen met `robotclaude convert tests/login.robot` uit het geïnstalleerde wheel. Robot Framework dry-run op de gegenereerde Markdown slaagde. Terugwisselen herstelde BOM, CRLF en de ontbrekende laatste newline. Undo na terugwisselen herstelde exact de Markdown.

De opdrachtproef roept de geregistreerde opdracht rechtstreeks aan. Hij simuleert geen fysieke sneltoets, procescrash of stroomuitval. Het renderresultaat is op HTML gecontroleerd, niet op beeldschermpixels.

## Geïnstalleerde versie

De [bewaarde VSIX en hashes](dependencies.md#pakketproef-090) horen bij broncommit e9f7f9e. De drie bovenstaande proeven slaagden ook in de geïnstalleerde versie naast RobotCode. In de eerste gecombineerde ontwikkelrun bleek de eerdere RobotCode-proef tests/login.robot al te gebruiken. Hij heeft nu een eigen probe-login.robot. De gemeten pakketproef draaide met een nieuwe werkmap.

De zeven tests in [test_markdown.py](../../python/tests/test_markdown.py) op het geïnstalleerde wheel slaagden, inclusief modelvergelijking en dry-run met één test, inverse in beide richtingen, behoud van uitleg en alle twaalf projectopties met expliciete editorwaarden. De [procesproef](../../vscode/tests/unit/process.test.ts) vergeleek de binaire conversie met het antwoord van de beheerde JSONL-kern en controleerde de invoergrens. Na herstart gaf de bewaarde CLI op tests/demo.robot dezelfde Settings in een verborgen codeblok. Een pad naar de andere proefmap werd geweigerd met exit 2. Een apart profiel zonder runtime gaf het hersteladvies voor 0.9.0.

### Bediening, fouten en herstel

Een aparte kopie van het testprofiel gebruikte de geïnstalleerde 0.9.0, RobotCode 2.9.0 en een tijdelijke Ctrl+Alt+F9 voor robotclaude.convert. De toets, het opdrachtenpalet en het editorcontextmenu RobotClaude op First.robot openden dezelfde diff met beide paden. Na beëindiging van alleen het proces robotclaude.server van het tijdelijke profiel tijdens de diff weigerde de editor bevestiging en vroeg opnieuw te starten. De SHA-256 van First.robot bleef gelijk aan het voorbeeld. De volgende diagramopdracht startte de kern opnieuw. npm run test:preview slaagde voor afsluiten, wisselen, bevestigen en Undo.

[De extra demoproef](../../integration-tests/host/demoConversion.cjs) na herstart gebruikte een bytegelijke kopie van de bewaarde demo. Vier keer kwamen de doelbytes overeen met de CLI van het profiel en gaf de dry-run op de hele tests-map met beide extensies precies één geslaagde test. Eén Undo na de eerste wissel herstelde de originele Robot-bytes. Na toevoeging van Eigen toelichting in Markdown, terugwisselen en opnieuw genereren kwam de tekst precies eenmaal voor. De bewaarde demo zelf is ongewijzigd. Gebruik de [herhaalopdracht](../developer/robot-markdown.md#pakketproef).
