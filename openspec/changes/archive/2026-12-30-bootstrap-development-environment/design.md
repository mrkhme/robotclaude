# Design

## Context

De map bevat CommonJS, een lege testopdracht en lokale OpenSpec 2.5.0. De huidige shell vindt geen werkende Python. De bestaande VS Code-instellingen bevatten onder meer Go-formattering en een lokale PATH-uitbreiding.

## Goals / Non-Goals

Eén herstelbaar project met een aparte testhost en een kleine productie-extensie. Geen globale generator, aanpassing van het normale editorprofiel of publicatie.

## Decisions

### Build en distributie

Behoud npm en package-lock.json. Gebruik TypeScript strict, @types/vscode passend bij de laagste geteste engines.vscode, @types/node passend bij de Extension Host en esbuild voor CommonJS met vscode als externe module. De lokaal geïnstalleerde Node-versie is geen bewijs voor de Node-versie in de host. Maak dist/extension.js het entrypoint. Controleer types apart met tsc --noEmit. Gebruik eslint, @eslint/js, typescript-eslint en prettier. Installeer @vscode/vsce lokaal. Inspecteer de inhoud via een expliciete lijst van toegestane distributiebestanden.

### Herstelcontract

| Opdracht | Verantwoordelijkheid |
| --- | --- |
| npm ci | Herstel vastgelegde devDependencies inclusief OpenSpec |
| npm run setup | Controleer platforms en checksums, herstel lokale runtime indien nodig, .venv, skills en testhost |
| npm run doctor | Toon versies, lokale paden, afwijkingen en herstelcommando’s zonder zelf te installeren |
| npm run build / watch | Bouw eenmalig of incrementeel met sourcemaps voor F5 |
| npm run lint / format / typecheck | Scheid verificatie van het herschrijven van bestanden |
| npm run test:unit | Vitest met @vitest/coverage-v8 voor pure logica |
| npm run test:integration | @vscode/test-cli, @vscode/test-electron en @types/mocha met geïsoleerde user-data-dir en extensions-dir |
| npm run test:robot | Gebruik de interpreter uit .venv met robotframework en robotcode voor eigen fixtures |
| npm run verify | Typecheck, lint, formatcontrole, build en alle vereiste tests. Geen onopgemerkte skips |
| npm run package | Productiebundel, inhoudscontrole en lokale VSIX |

Gebruik indien mogelijk een bestaande geschikte interpreter uitsluitend om .venv te maken. Anders een versiegebonden projectlokale runtime in .tools met gecontroleerde herkomst. Leg de ondersteunde combinatie en Python-lock met hashes vast. Geen wijziging van systeem-PATH, pip buiten de venv of globale npm-configuratie. Downloads bij de eerste setup mogen nodig zijn. Herhaalbaar offline testen na opwarming. Isoleer de RobotCode-testinstallatie in .vscode-test. Houd .tools, caches, dist, .venv, testresultaten en VSIX buiten Git.

### Skillbeheer

Maak een projectmanifest met bron-URL, revisie, controlesom, licentie, installatiedoel en reviewbesluit. Behoud skillsScope project en herstel gegenereerde OpenSpec-skills met de vastgelegde CLI zonder andere agents te configureren. Beoordeel [RobotCode](https://robotcode.io/guides/ai-agents/setting-up/), [vscode-ext-commands](https://github.com/github/awesome-copilot/tree/main/skills/vscode-ext-commands) en [de gespecialiseerde skills](https://github.com/s-hiraoku/vscode-sidebar-terminal/tree/main/.claude/skills) voor extension-expert, test-setup, tdd-expert en debugger. Controleer ook referenties, scripts, agentgebonden instructies en conflicten met de lokale CLI. Neem goedgekeurde inhoud onder .agents/skills op of herstel die vanuit het manifest. Sla ongeschikte skills gemotiveerd over en documenteer een lokale werkwijze in AGENTS.md. Geen globale pluginmarktplaats. Webviews, Robocop en eigen specialistische skills wachten op een concrete behoefte.

## Risks / Trade-offs

Versiedrift of netwerkuitval → controleer hashes vóór gebruik en laat doctor de ontbrekende stap aanwijzen. Overschrijven van instellingen → voeg gericht samen en vergelijk de uitgangssituatie.

## Migration Plan

Begin met een lege testhost en statuscommando. Bewijs een tweede setup in een schone kopie. Bij terugdraaien alleen beheerde projectbestanden herstellen, nooit de persoonlijke installatie verwijderen.
