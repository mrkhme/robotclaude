# Proposal — Lokale ontwikkelomgeving en controleerbare installatie

[Roadmap](../../../../roadmap.md) · 01 · Voorwaarde voor MVP

## Why

De huidige npm-map bevat OpenSpec en een lege testopdracht. Om RobotCode-integratie reproduceerbaar te testen hebben we een startbare extensie en een geïsoleerd Robot-project nodig.

## What Changes

- Behoud bestaande VS Code-instellingen en OpenSpec. Voeg een minimale TypeScript-extensie met F5-profiel en een lokaal statuscommando toe.
- Lever vergrendelde Node- en Python-afhankelijkheden, projectlokale skills en een herhaalbare setup zonder globale installatie.
- Maak test-, controle- en packagingcommando’s beschikbaar. Scheid tests, ontwikkelhulpmiddelen en distributiebestanden.

## Capabilities

### New Capabilities

- `development-environment`: Ontwikkelaars kunnen na een clone lokale tools, skills en een testprofiel herstellen en storingen diagnosticeren.

### Modified Capabilities

Geen.

## Impact

Na 00 krijgen gebruikers een installatiegids en ontwikkelaars een reproduceerbare lokale setup, inclusief herstel van RTK en Ponytail.

Raakt package.json, lockbestanden, .vscode, .agents/skills, AGENTS.md, testfixtures en README. Installeert geen extensies in het persoonlijke profiel. Geen importfunctionaliteit.

Zie [ontwerp](design.md), [scenario’s](specs/development-environment/spec.md) en [uitvoering](tasks.md).
