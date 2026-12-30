# Projectskills herstellen

De [inventaris](../../skills.json) bevat de bron, revisie, licentie en beslissing. SHA-256 geldt per bestand na omzetting van CRLF naar LF. Bij uitgesloten kandidaten geldt de controlesom voor SKILL.md. Skills ondersteunen het ontwikkelwerk en horen buiten de VSIX.

## Na een clone op Windows

1. Voer `npm ci` en `npm run setup` uit. Voor uitsluitend skillherstel na npm ci volstaat `node scripts/skills.cjs`. De eerste download van Ponytail gebruikt curl.exe en raw.githubusercontent.com.
2. Controleer met `npx --no-install openspec list --json` of root.path naar deze projectmap wijst. Het script genereert de acht OpenSpec-skills met de lokale CLI in een tijdelijke projectmap onder .work. Het aangepaste profiel geldt alleen voor het kindproces en selecteert ook new. Het kopieert uitsluitend ontbrekende gecontroleerde bestanden onder .agents/skills.
3. Herstart Codex in de projectmap. Verwacht acht OpenSpec-skills, RTK en zeven Ponytail-skills (basis, audit, debt, gain, help, review en task-to-pr). Volg bij ontbrekende namen de melding van het script. Bij een afwijkende hash blijft het bestand behouden. Vergelijk met de opgegeven revisie en verplaats eigen werk vóór herstel. Herhaal het script na een afgebroken download.
4. `git ls-files .agents/skills` toont alleen rtk/SKILL.md. Git levert de instructie, de optionele executable staat er los van. Controleer eerst tools/node_modules/.bin/rtk.exe en daarna `Get-Command rtk`. Zonder executable werkt `git status -sb`. Herstel de instructie na controle van eigen werk met `git restore -- .agents/skills/rtk/SKILL.md`.

## Beoordeling

De [RobotCode-gids](https://robotcode.io/guides/ai-agents/setting-up/) verwijst naar de versiegebonden plugin. Voor de MVP blijven directe Robot- en Libdoc-controles nodig. De andere kandidaten hanteren aanvullende opdrachtconventies, publiceren, genereren testconfiguratie of veronderstellen eigen scripts. Zie per kandidaat de motivatie in de inventaris. Setup meldt uitgesloten bronnen en voert geen scripts van die bronnen uit. Controleer bij herziening van een bron eerst licentie, agentinstructies, referenties en scripts. Neem onbeoordeelde of niet toegestane bestanden nooit op.

## Ponytail-licentie

Voor de herstelde Ponytail-bestanden geldt onderstaande oorspronkelijke licentie.

```
MIT License

Copyright (c) 2026 DietrichGebert

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
