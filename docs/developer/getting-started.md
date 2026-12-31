# Ontwikkelen op Windows x64

Gebruik PowerShell 7, Git, VS Code met `code.cmd` op PATH, Node.js en npm. Zie [ontwikkelomgeving](development-environment.md) voor de geteste versies. Begin in een nieuwe werkmap.

```powershell
git clone https://github.com/mrkhme/robotclaude.git
Set-Location robotclaude
npm ci
npx --no-install openspec list --json
npm run setup
npm run doctor
.venv/Scripts/robotclaude.exe check imports examples/demo --format json
```

Controleer de projectroot en actieve changes. Verwacht bij doctor de testextensies, de vastgelegde Python-versie en de kernversie. De CLI meldt een volledige scan zonder bevindingen. Controleer bij een installatiefout eerst de verbinding met de pakketbron en de lockfile. Installeer geen globale pakketten.

## Eerste wijziging

- Lees [AGENTS](../../AGENTS.md), de [roadmap](../../roadmap.md) en de [OpenSpec-werkstappen](openspec-workflow.md). Vergelijk de beoogde functie met [RobotCode](robotcode-integration.md).
- Volg de [architectuur](architecture.md) en [Python-build](python.md). De CLI in `.venv` en de geïsoleerde runtime van de ontwikkelhost gebruiken hetzelfde wheel. Start de host met [F5](debugging.md).
- Voer `npm run verify` uit. De opdracht bouwt het wheel, test Python, bereidt de beheerde ontwikkelruntime voor en controleert TypeScript, opmaak, bundel, unitproeven, [Robot-fixtures](fixtures.md) en [hosttests](testing.md). Houd het testvenster op de voorgrond.
- Herhaal bij wijzigingen aan [Fix All](fix-all.md) de previewproef. Volg daarna de [pakketprocedure](releasing.md) en bewaar het gecontroleerde profiel buiten Git.

De [lokale AI-proef](../research/ai-evaluation.md) blijft buiten het pakket. Het stopbesluit voor echte modelaanvragen blijft gelden.
