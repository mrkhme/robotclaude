# Suiteafhankelijkheden naast RobotCode

## Afbakening op Windows x64

31 december 2026. [De pakketproef van 0.8.0](shared-core.md) bevestigt de gedeelde projectinventaris en importcontrole. De [eerste vergelijking](robotcode-overlap.md) is opnieuw gecontroleerd voor VS Code 1.151.1 en RobotCode 2.9.0. In het geïsoleerde manifest staan onder meer de keywordboom en documentatienavigatie. Gebruik RobotCode voor definities, referenties, documentatie en afzonderlijke importdiagnoses.

Herhaal na het maken van de vertrouwde proefkopie uit de eerste vergelijking. Deze aanroepen horen alleen bij de proef omdat RobotCode libraries kan laden.

```powershell
(Get-Content .vscode-test/dev/extensions/d-biehl.robotcode-2.9.0/package.json -Raw | ConvertFrom-Json).contributes.commands.command
.venv/overlap/Scripts/robotcode.exe --version
.venv/overlap/Scripts/robotcode.exe analyze --help
.venv/overlap/Scripts/robotcode.exe analyze code --help
.venv/overlap/Scripts/robocop.exe list reports
Push-Location .venv/overlap/demo
../Scripts/robotcode.exe --root . analyze code --collect-unused tests resources
Pop-Location
```

| Onderdeel | Waarneming en aanvulling |
| --- | --- |
| 11a | De optionele analyzer vermeldt afhankelijkheden, maar biedt alleen code en cache. De zeven proefbestanden gaven vier fouten, vier waarschuwingen en twee informatieve meldingen. RobotCode wijst op ontbrekende en dubbele imports. Het diagram heeft aanvullend projectbrede directe pijlen, cycli en losse bronnen nodig. |
| 11b | Geen opdracht gevonden voor omgekeerd bereik van combinaties van bronnen met aantallen unieke suites. Individuele referenties blijven bij RobotCode. |
| 11c | Drie KeywordNotUsed en één VariableNotUsed op definities, geen melding op de imports van idle.robot. Hergebruik de RobotClaude-importcontrole op regelniveau en bepaal afzonderlijk bereik vanaf suites. |
| 11d | Geen interactieve projectgraaf of Mermaid-export gevonden bij de editoropdrachten, analyseformaten of rapporten van de optionele lintinstallatie met Robocop 9.6.1. Beperk eigen navigatie tot de bronnen en importregels in de graaf. |
