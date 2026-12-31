# Lokaal pakket
Kies een nieuwe semantische versie met `npm version patch --no-git-tag-version` voor een reparatie of minor voor functies. Controleer CHANGELOG en draai npm run verify en npm run package. De ZIP-controle accepteert alleen twee VSIX-metadatabestanden, manifest, README en dist/extension.js. Bewaar dist/robotclaude.vsix per versie buiten de buildmap met commit en Get-FileHash.

Volg de [installatie](../user/installation.md). Sluit de host en draai met PACKAGED=1 npm run test:integration. Controleer het geïnstalleerde pad en versienummer. Installeer voor herstel de bewaarde vorige VSIX met --force in hetzelfde testprofiel. Publiceer niets.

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

De testhost laadt alleen de lege testuitbreiding uit test/runner als ontwikkelpad. RobotClaude moet uit de nieuwe extensions-map komen. Controleer de focusmeldingen en afsluitcodes per run.

## Importcontrole in 0.6.0

Gebruik voor de bovenstaande historische 0.5.1-proef de bronversie ade27e9 met de bijbehorende pakkettests. Vanaf 0.6.0 verwacht de host ook de importcontrole en de nieuwe pakketversie. Herhaal voor 0.6.0 dezelfde procedure met een nieuw profiel en wijs $vsix naar de nieuw gebouwde dist/robotclaude.vsix. Controleer naast de vier combinaties de [verwijderproef](testing.md#importcontrole). Bewaar elke geteste build onder een eigen versie en broncommit.
