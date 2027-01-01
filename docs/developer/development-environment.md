# Windows x64
Gebruik PowerShell 7, Git, curl.exe, tar.exe, VS Code 1.151.1 met code.cmd op PATH, Node 26.13.1 en npm 11.20.0. Voer na de [clone](getting-started.md) `npm ci`, `npm run setup` en `npm run doctor` uit. Verwacht OK bij Python, testextensies en CLI. Herhaal setup bij ontbrekende componenten.

Eerste installatie gebruikt npm, NuGet, PyPI, GitHub en zo nodig Marketplace. Setup kopieert beschikbare versies van RobotCode 2.9.0, Python 2026.14.0 en debugpy 2026.6.0 uit de lokale extensiemap. Testdata en profielen staan in .vscode-test. Houd die map privé. Zie [Python](python.md), [skills](ai-skills.md), [tests](testing.md), [debuggen](debugging.md) en [verpakken](releasing.md).

Vanaf 0.8.0 bouwt setup ook [het Python-wheel](python.md). Controleer met `.venv\Scripts\robotclaude.exe --version` en `npm run test:python`. Doctor moet ook de kernversie tonen. Na aanpassing van de versie in package.json horen package-lock.json, vscode/package.json, python/pyproject.toml en python/src/robotclaude/__init__.py dezelfde versie te hebben.

## Minimumversie van VS Code

Vanaf RobotClaude 0.9.1 geldt VS Code 1.149.0 als ondergrens. RobotCode 2.9.0 declareert `^1.131.0`. Voor de editoradapter gebruiken we `@types/vscode` 1.146.0, de hoogste gepubliceerde versie onder 1.149.0 bij de pakketproef. Het manifest van de extensie en dat van de testhost hanteren dezelfde ondergrens. De pakketcontrole leest deze uit de gebouwde VSIX.

Herhaal de proef met de officiële Windows x64 ZIP van VS Code 1.149.0, uitgepakt onder `.tools/code149`. Open een nieuwe PowerShell-sessie vanuit de projectmap. Deze opdrachten wijzigen alleen de zoekvolgorde van deze sessie. Gebruik een eigen testprofiel voor deze editorversie.

```powershell
$env:Path = "$(Resolve-Path .tools/code149/bin);$env:Path"
$env:RC_PROFILE = Join-Path $PWD '.vscode-test/compat149'
code.cmd --version
npm run setup
npm run doctor
node scripts/runtime.cjs .vscode-test/compat149
npm run verify
```

Gebruik bij een nieuwe kernbuild opnieuw de runtime-opdracht voor dit profiel. Controleer in de hostuitvoer de versie van VS Code en de status van RobotCode en de kern. Volg daarna de [pakketprocedure](releasing.md).
