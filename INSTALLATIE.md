# RobotClaude 0.9.1 installeren op Windows x64

Download [RobotClaude-0.9.1-windows-x64.zip](https://github.com/mrkhme/robotclaude/releases/download/v0.9.1/RobotClaude-0.9.1-windows-x64.zip) bij **Assets**. Kies **Alles uitpakken** en open de map met `RobotClaude-0.9.1.vsix`. De automatisch gegenereerde downloads **Source code** bevatten de runtime niet.

## VS Code en RobotCode

Getest met VS Code Desktop 1.149.0 en 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. Installeer RobotCode afzonderlijk in het gewenste VS Code-profiel. Kies voor RobotCode een eigen Python-interpreter met Robot Framework. De map `runtime` is uitsluitend voor RobotClaude.

1. Open in VS Code de uitgepakte submap **demo** via **File → Open Folder**. Vertrouw alleen deze map als je de inhoud kent. Zonder vertrouwen start de analysekern niet.
2. Druk op Ctrl+Shift+P, kies **Extensions: Install from VSIX...** en selecteer `RobotClaude-0.9.1.vsix`. Herlaad het venster als VS Code daarom vraagt.
3. Open `tests/demo.robot`. Kies via Ctrl+Shift+P **RobotClaude: Runtime installeren**. Selecteer de uitgepakte map **runtime** zelf, met daarin `python.exe`, `python313._pth` en het wheel. Bevestig met **Installeren**.
4. Herlaad het venster met **Developer: Reload Window**. Kies **RobotClaude: Status**. Verwacht versie 0.9.1, RobotCode 2.9.0 en **Kern actief**.

Bij een update voer je stap 2 tot en met 4 opnieuw uit met de VSIX en runtime uit dezelfde ZIP. Meng geen versies. Bij een ontbrekende of onvolledige runtime pak je de ZIP opnieuw uit in een lege map en herhaal je stap 3. De extensie controleert de bestanden en bewaart een eigen kopie in de profielopslag.

## Probeer de demo

Kies **RobotClaude: Suiteafhankelijkheden** en volg de pijlen van demo.robot via session.resource naar indirect.resource. Sluit het diagram. Voeg onder de laatste stap in demo.robot deze regel toe met vier spaties voor de naam.

```robotframework
    Log In As Customer
```

Wacht op de onderstreping door RobotCode. Druk op Ctrl+. op de naam en kies **Import Resource · ../resources/auth.resource**. Onder Settings verschijnt `Resource    ../resources/auth.resource`. Ctrl+Z draait de import terug. Probeer daarna **Log In As** met Ctrl+Space. Kies dezelfde bron om de naam en import samen aan te vullen. Sluit zonder opslaan om de demo te herstellen.

## CLI zonder installatie

Open PowerShell in de uitgepakte map naast de VSIX. De meegeleverde Python-runtime werkt ook zonder VS Code.

```powershell
.\runtime\python.exe -I -m robotclaude.cli --version
.\runtime\python.exe -I -m robotclaude.cli check imports .\demo --format json
$LASTEXITCODE
```

Verwacht versie 0.9.1, een volledige controle zonder bevindingen en exitcode 0. De CLI leest de catalogus in `demo\pyproject.toml`.

## Optioneel een eigen CLI installeren

Gebruik een aparte omgeving met Python 3.13 als je het commando `robotclaude.exe` wilt. Voer dit uit naast de VSIX met de Windows Python-launcher. Het wheel staat ook als losse download bij de release.

```powershell
py -3.13 -m venv .cli
.\.cli\Scripts\python.exe -I -m pip install --no-index --no-deps .\robotframework_robotclaude-0.9.1-py3-none-any.whl
.\.cli\Scripts\robotclaude.exe check imports .\demo --format json
```

Het wheel alleen installeert de VS Code-extensie niet. Voor verdere uitleg zie [CLI](https://github.com/mrkhme/robotclaude/blob/v0.9.1/docs/user/cli.md), [suiteconversie](https://github.com/mrkhme/robotclaude/blob/v0.9.1/docs/user/robot-markdown.md) en [diagrammen](https://github.com/mrkhme/robotclaude/blob/v0.9.1/docs/user/dependencies.md).
