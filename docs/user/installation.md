# RobotClaude installeren op Windows x64

Voor VS Code 1.149 gebruik je [versie 0.9.1 of hoger](../../INSTALLATIE.md). De VSIX van 0.9.0 vereist minimaal 1.150.0. De onderstaande stappen beschrijven de eerdere testversie.

Voor de bewaarde demo volstaat [Start.cmd](getting-started.md). Die omgeving heeft een eigen profiel met de bijpassende runtime. Laat het profiel van 0.7.0 intact.

## Van 0.7.0 naar 0.9.0

De aanvullende functies vereisen nu een eigen lokale Python-kern. Gebruik de VSIX en de map `runtime` van **dezelfde build** uit een vertrouwde bron. Vergelijk de pakketcontrolesommen met [het pakketverslag](../research/dependencies.md). Bewaar beide onderdelen voor herstel.

1. Open je afzonderlijke testprofiel in VS Code Desktop. Gebruik RobotCode 2.9.0 en de interpreter van je testproject met Robot Framework. Open de projectmap zelf, bijvoorbeeld `demo`. Vertrouw alleen projecten waarvan je de inhoud kent.
2. Kies **Extensions → … → Install from VSIX…** en selecteer de VSIX. Herlaad het venster en open een Robot-bestand. Kies via Ctrl+Shift+P **RobotClaude: Status**. Zonder passende omgeving blijft de status beschikbaar. RobotCode werkt zelfstandig door.
3. Kies **RobotClaude: Runtime installeren**. Selecteer de volledige uitgepakte map `runtime` met `python.exe`, `python313._pth` en het wheel. Controleer versie en bestemming en kies **Installeren**. Annuleren laat je omgeving intact.
4. Herlaad het venster. Controleer opnieuw **RobotClaude: Status** en volg de [demostappen](getting-started.md). Bestaande [instellingen](configuration.md) blijven staan.

De extensie controleert alle bestanden aan de hand van de SHA-256-waarden in de VSIX. Ze activeert pas na een lokale versieproef een nieuwe map onder de eigen profielopslag. Voor deze installatie zijn geen download, pip of systeemwijzigingen nodig. Kies deze beheerde interpreter nooit voor RobotCode of voor je tests. De [CLI](cli.md) kan afzonderlijk geïnstalleerd worden.

## Nieuwe ontwikkelproef

Open PowerShell vanuit de repository na [setup](../developer/development-environment.md) en `npm run package`. Gebruik een nieuw profiel zodat een eerdere installatie de eerste inrichting niet overslaat.

```powershell
$env:PACKAGED = '1'
$env:RC_PROFILE = Join-Path $PWD ('.vscode-test/install-' + [guid]::NewGuid())
node scripts/host.cjs setup
$p = $env:RC_PROFILE
$profiel = @("--user-data-dir=$p/data", "--extensions-dir=$p/extensions")
code @profiel --install-extension "$PWD/dist/robotclaude.vsix"
code @profiel --new-window "$p/demo"
Remove-Item Env:PACKAGED, Env:RC_PROFILE
```

Ga verder met de statuscontrole in stap 2 en selecteer in stap 3 de map `dist/runtime`. Voor verwijderen sluit je het testvenster en gebruik je in dezelfde shell `code @profiel --uninstall-extension robotclaude.robotclaude`. Controleer met `code @profiel --list-extensions` dat de extensie weg is. Bewaar eerdere testprofielen.
