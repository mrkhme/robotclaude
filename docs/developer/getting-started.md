# Ontwikkelen
Gebruik Git, Node.js en npm (getest met Node 26.13.1 en npm 11.20.0). Voer uit in PowerShell.

```
git clone https://github.com/mrkhme/robotclaude.git
cd robotclaude
npm ci
npx --no-install openspec list --json
```

Controleer de projectroot en actieve changes. Controleer bij installatiefouten de registryverbinding en de lockfile. Volg de [setup](development-environment.md). Lees [AGENTS](../../AGENTS.md), de [roadmap](../../roadmap.md) en de [werkstappen](openspec-workflow.md).

Zie [RobotCode-proef](robotcode-integration.md).

Zie [architectuur](architecture.md).

De [hosttests](testing.md) controleren Ctrl+. en aanvullen in de editor.
Voor het optionele onderzoek buiten het pakket staan de [metingen en proefopdracht](../research/ai-evaluation.md) apart.

Volg voor [Fix All Missing Imports](fix-all.md) de previewproef en het gezamenlijke herstel in de host.
