# Ontwikkelen
Gebruik Git, Node.js en npm (getest met Node 26.13.1 en npm 11.20.0). Voer uit in PowerShell.

```
git clone https://github.com/mrkhme/robotclaude.git
cd robotclaude
npm ci
npx --no-install openspec list --json
```

Controleer de projectroot en actieve changes. Controleer bij installatiefouten de registryverbinding en de lockfile. De extensiebuild volgt in 01. Lees [AGENTS](../../AGENTS.md), de [roadmap](../../roadmap.md) en de [werkstappen](openspec-workflow.md).
