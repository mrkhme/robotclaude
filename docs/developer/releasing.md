# Lokaal pakket

Werk vanuit een schone broncommit op Windows x64. Houd de versie in package.json, package-lock.json, vscode/package.json, python/pyproject.toml en python/src/robotclaude/__init__.py gelijk. Controleer CHANGELOG. Publiceer niets.

## Afzonderlijke bouw

Bouw vanuit python/ met Python 3.13 en flit_core 3.12.0 via python -m flit_core.wheel. De installatie van het wheel vereist Robot Framework 7.5.1. Vanuit de hoofdmap controleert npm run wheel ook de productversies en installeert het wheel in .venv. npm run runtime maakt het manifest en de lokale runtime. Met dat manifest bouwt npm run build alleen de client naar vscode/dist/extension.js. npm run package herhaalt de gedeelde bouw, verpakt vanuit vscode/ en controleert dist/robotclaude.vsix.

## Bouw en installatie

Voer vanuit de projectroot de volgende stappen uit in PowerShell 7.3 of hoger. Stop bij een mislukte controle.

```powershell
npm ci
npm run setup
npm run doctor
npm run verify
npm run package
npx --no-install openspec validate --all --strict
$commit = git rev-parse --short HEAD
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
$p = "$env:USERPROFILE\RobotClaude-Test\$version-$commit"
pwsh -NoProfile -File scripts/demo.ps1 -Commit $commit
```

De VSIX-controle accepteert alleen twee metadatabestanden, manifest, README en `dist/extension.js`. De VSIX bevat geen afzonderlijke diagramrenderer. De bundel bevat de SHA-256-waarden uit `dist/runtime.json`. De [runtimebouw](../../scripts/runtime.cjs) controleert het [Windows x64-archief van CPython 3.13.17](https://www.python.org/downloads/release/python-31317/). De map bevat de meegeleverde LICENSE.txt, het ISC-wheel uit dezelfde build en een aangepast `python313._pth` met alleen python313.zip, wheel, het gecontroleerde Robot Framework-wheel vanaf 0.10.0 en de eigen map. Controleer de wheel-inhoud met `tar.exe -tf (Get-Item dist/robotframework_robotclaude-*.whl).FullName` bij één wheel. Verwacht de kern en pakketmetadata. Houd testbestanden, skills en ontwikkelpakketten buiten de distributie.

[demo.ps1](../../scripts/demo.ps1) weigert een bestaande doelmap. Zonder argument gebruikt het de korte hash van HEAD. Bij de eerste runtimebouw leest pip de Robot Framework-regel uit requirements.lock via .tools/robotframework-7.5.1.lock. De demo controleert en gebruikt het al verpakte wheel uit dist/runtime. De installatie zelf gebruikt alleen lokale wheels. De RobotCode-interpreter in `python` komt uit het vastgezette NuGet-archief. Het script richt de gecontroleerde extensieruntime apart in onder `data/User/globalStorage`. Het installeert de exacte VSIX, vergelijkt de bundel, test CLI en dry-run en schrijft Start.cmd. De [handmatige installatie](../user/installation.md) test de expliciete toestemming in een ander profiel.

Bewaar de map `$p` buiten Git. Vergelijk `source.txt` en `SHA256SUMS.txt` met de gecontroleerde commit en pakketten. Noteer die gegevens samen met de resultaten in [het pakketverslag](../research/project-graph.md). Een mislukte build blijft een proefversie. Laat eerdere combinaties intact.

## Diagrammen vergelijken in 0.20.0

Gebruik de [hosttest](../../integration-tests/host/dependencies.cjs) in `npm run test:integration`. Vergelijk per opgeslagen fixture Folders, Files en Keywords op dieptes -1, 0, 1, 2 en 3 in zowel MD als MMD. Kies voor diepte 0 een map. Gebruik aan beide kanten hetzelfde project, startpad, dezelfde interpreter, catalogus, importcontrole, filters en limiet. Vergelijk de UTF-8-uitvoer van de CLI inclusief integriteitsmarkering byte voor byte met het geopende bestand. Controleer wijzigingen in onopgeslagen buffers daarna apart.

Herhaal de [twee demostappen](../user/getting-started.md#projectdiagram-en-conversie) met `$p\Start.cmd` en de standaardinstellingen. Voer vanuit de projectroot met PowerShell 7.4 of nieuwer de volgende vergelijking uit. Omleiding van native uitvoer bewaart vanaf die versie de oorspronkelijke bytes.

```powershell
$cli = "$p\python\Scripts\robotclaude.exe"
$interpreter = "$p\python\python.exe"
Push-Location "$p\demo"
try {
    & $cli graph . --usage --interpreter $interpreter > "$p\cli-project.md"
    if ($LASTEXITCODE -ne 0) { throw "Projectgraaf mislukt" }
    & $cli graph . --dependencies tests/demo.robot --level keywords --depth 2 --usage --interpreter $interpreter > "$p\cli-suite.md"
    if ($LASTEXITCODE -ne 0) { throw "Suitegraaf mislukt" }
    foreach ($pair in @(@("project", "project-files-depth-all"), @("suite", "tests-demo-keywords-depth-2"))) {
        $expected = Get-FileHash "$p\cli-$($pair[0]).md" -ErrorAction Stop
        $actual = Get-FileHash ".graphs/$($pair[1]).md" -ErrorAction Stop
        if ($actual.Hash -ne $expected.Hash) { throw "Verschil bij $($pair[1])" }
    }
} finally {
    Pop-Location
}
```

Controleer ook de [bewaarde routes](dependencies.md#bewaarde-routes). Sluit de terminal en het testvenster, wacht tot het geïsoleerde proces is gestopt en herhaal de vergelijking na Start.cmd. Noteer de uitkomst en de [prestatiemetingen](../research/performance.md) bij de broncommit.

## Start en herstart in 0.18.0

De [pakketproef](../research/python-product.md#pakketproef-0180) gebruikt C:\Users\Mark Henneman\RobotClaude-Test\0.18.0-e2e82af\Start.cmd. Start voor een eigen bouw $p\Start.cmd. Vertrouw alleen de bekende demo. Open een nieuwe PowerShell-terminal. Controleer met Get-Location en Get-Command robotclaude dat de werkmap demo is en het programma in $p\python\Scripts staat. Vergelijk robotclaude met robotclaude --help, controleer --version en voer robotclaude check imports . uit. Verwacht dezelfde hulp, de pakketversie, geen bevindingen en telkens exit 0. Sluit de terminal en het venster, start opnieuw en herhaal. De PATH-aanpassing geldt alleen in nieuwe terminals van dit profiel.

## Test van de geïnstalleerde 0.18.0

Sluit het testvenster en gebruik dezelfde PowerShell-sessie. Houd het testvenster tijdens de hostproeven op de voorgrond. De testhost opent een eigen kopie van de fixture naast de blijvende demo.

```powershell
$env:RC_PROFILE = $p
$env:PACKAGED = '1'
$env:MATRIX = '1'
npm run test:integration
Remove-Item Env:MATRIX
$env:NO_RC = '1'
npm run test:integration
Remove-Item Env:NO_RC, Env:PACKAGED, Env:RC_PROFILE
node scripts/benchmark.cjs "$p"
& "$p\CLI.cmd" --format json
```

Controleer ook de [projectgraaf met twee routes](dependencies.md#bewaarde-routes). Herhaal de [prestatieproef](testing.md#prestatieproef-met-geïnstalleerde-extensies). Start vervolgens via Start.cmd buiten de ontwikkelmap, sluit het venster en herhaal de [gebruikersproef](../user/getting-started.md). Controleer dat de CLI dezelfde demo leest en de status bij ontbrekende runtime hersteladvies geeft in een apart profiel. Controleer als terugweg `%USERPROFILE%\RobotClaude-Test\0.7.0-dcf4f9c\Start.cmd` met de eigen extensiemap en demo.

## MVP-matrix

Test het exact te bewaren pakket met RobotCode in een schoon, geïsoleerd profiel en een kopie van de demo. Noteer broncommit, pakketversie, SHA-256, editor- en RobotCode-versies en interpreter. Leg per proef de begintoestand, gekozen bron, volledige verwachte en werkelijke tekst, diagnose vóór en na, dry-run en Undo vast.

| Bron | Route | Aanroep | Verwachte import |
| --- | --- | --- | --- |
| Resource | Plakken en Ctrl+. | `Log In As Customer` | `Resource    ../resources/auth.resource` |
| Library | Plakken en Ctrl+. | `Append To List    ${items}    ok` | `Library    Collections` |
| Resource | Aanvullen | `Log In As` → `Log In As Customer` | `Resource    ../resources/auth.resource` |
| Library | Aanvullen | `Append To` → `Append To List` | `Library    Collections` |

Controleer ook bronkeuze bij gelijke namen, reeds zichtbare en indirecte imports, onbekende of ongeldige invoer, Escape, verouderde lijsten, nieuwe Settings, commentaar, CRLF en ontbrekende RobotCode. Gebruik de volledige [acceptatiematrix](../../roadmap.md#acceptatie-van-de-mvp); deze tabel vervangt de overige scenario's niet. Vermeld mislukte of niet-uitgevoerde proeven expliciet en houd de vrijgave open bij onverklaarde Undo-fouten. Een hostrun vanuit de ontwikkelmap is geen bewijs voor het geïnstalleerde pakket.

## Test van de geïnstalleerde 0.5.1

Zie het [pakketverslag](../research/mvp-0.5.1.md). Voor een herhaling kies je een nieuwe lege profielmap en de bewaarde VSIX. Voer in PowerShell vanuit de bronmap na setup het volgende uit.

```powershell
$env:PACKAGED = '1'
$env:RC_PROFILE = Join-Path $PWD ('.vscode-test/proef-' + [guid]::NewGuid())
node scripts/host.cjs setup
$vsix = "$HOME\RobotClaude-Test\0.5.1-ade27e9\RobotClaude-0.5.1.vsix"
Get-FileHash $vsix
code --user-data-dir "$env:RC_PROFILE/data" --extensions-dir "$env:RC_PROFILE/extensions" --install-extension $vsix
$env:MATRIX = '1'
npm run test:integration
Remove-Item Env:MATRIX
$env:NO_RC = '1'
npm run test:integration
Remove-Item Env:NO_RC, Env:PACKAGED, Env:RC_PROFILE
```

De testhost laadt alleen de lege testuitbreiding uit integration-tests/runner als ontwikkelpad. RobotClaude moet uit de nieuwe extensions-map komen. Controleer de focusmeldingen en afsluitcodes per run.

## Importcontrole in 0.6.0

Gebruik voor de bovenstaande historische 0.5.1-proef de bronversie ade27e9 met de bijbehorende pakkettests. Vanaf 0.6.0 verwacht de host ook de importcontrole en de nieuwe pakketversie. Herhaal voor 0.6.0 dezelfde procedure met een nieuw profiel en wijs $vsix naar de nieuw gebouwde dist/robotclaude.vsix. Controleer naast de vier combinaties de [verwijderproef](testing.md#importcontrole). Bewaar elke geteste build onder een eigen versie en broncommit.

## Bewaarde demo na herstart

Sluit het demovenster en voer deze extra proef uitsluitend in het eigen, ongewijzigde testprofiel uit. Gebruik de testmap $p uit de bouwstappen. Laat de host op de voorgrond. De [proef](../../integration-tests/host/demo.cjs) gebruikt de vaste testhostinstellingen voor vertrouwde fixtures en wijzigt alleen het geheugen van de editor. Controleer de regel TERMINAL. De [proef](../../integration-tests/host/terminal.ps1) draait in een nieuwe geïntegreerde PowerShell zonder opgelegde werkmap of PATH en controleert de executable, de twee hulpvormen, versie en importcontrole. Vergelijk de vier regels DEMO met Undo OK, de vier WORKSHOP-regels voor padherstel en aanvullen, afsluitcode 0 en de oorspronkelijke bestandsinhoud. Een normale start via Start.cmd behoudt Workspace Trust.

```powershell
$env:RC_PROFILE = $p
node -e "const h=require('./scripts/host.cjs'),path=require('path');require('@vscode/test-electron').runTests({vscodeExecutablePath:h.code,launchArgs:[...h.args,h.workspace],extensionDevelopmentPath:path.resolve('integration-tests/runner'),extensionTestsPath:path.resolve('integration-tests/host/demo.cjs')}).catch(()=>process.exitCode=1)"
Remove-Item Env:RC_PROFILE
& "$p\CLI.cmd" --format json
```
