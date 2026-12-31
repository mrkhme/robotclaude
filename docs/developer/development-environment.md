# Windows x64
Gebruik PowerShell 7, Git, curl.exe, tar.exe, VS Code 1.151.1 met code.cmd op PATH, Node 26.13.1 en npm 11.20.0. Voer na de [clone](getting-started.md) `npm ci`, `npm run setup` en `npm run doctor` uit. Verwacht OK bij Python, testextensies en CLI. Herhaal setup bij ontbrekende componenten.

Eerste installatie gebruikt npm, NuGet, PyPI, GitHub en zo nodig Marketplace. Setup kopieert beschikbare versies van RobotCode 2.9.0, Python 2026.14.0 en debugpy 2026.6.0 uit de lokale extensiemap. Testdata en profielen staan in .vscode-test. Houd die map privé. Zie [Python](python.md), [skills](ai-skills.md), [tests](testing.md), [debuggen](debugging.md) en [verpakken](releasing.md).

Vanaf 0.8.0 bouwt setup ook [het Python-wheel](python.md). Controleer met `.venv\Scripts\robotclaude.exe --version` en `npm run test:python`. Doctor moet ook de kernversie tonen. Na aanpassing van de versie in package.json horen pyproject.toml en robotclaude/__init__.py dezelfde versie te hebben.
