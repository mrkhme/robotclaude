# RobotClaude testen op Windows

Gebruik voor versie 0.5.1 de map `%USERPROFILE%\RobotClaude-Test\0.5.1-ade27e9`. De proefversies van 0.5.0 blijven apart staan. Open de lijst met Ctrl+Space als deze niet vanzelf verschijnt.

Dubbelklik in de bewaarde testmap op Start.cmd. Dit start een eigen VS Code-profiel met RobotCode 2.9.0 en opent demo/tests/demo.robot. Voor een nieuwe installatie volg je [installatie](installation.md) en [configuratie](configuration.md).

Controleer via Ctrl+Shift+P → RobotClaude: Status dat beide extensies geladen zijn. Wacht op de RobotCode-analyse. Het profiel gebruikt de interpreter uit de projectmap, `%USERPROFILE%\Workspace\robotclaude\.venv\Scripts\python.exe` (Python 3.13.17, Robot Framework 7.5.1). Onder demo/.vscode/settings.json staat al `"robotclaude.libraries": [{"name":"Collections","libdoc":"Collections.json"}]`.

1. Plak onder Create List een regel met vier spaties en `Log In As Customer`. Zet de cursor op de onderstreepte naam en druk Ctrl+. Kies **Import Resource · ../resources/auth.resource**. De aanroep blijft staan en de onderstreping verdwijnt. Bovenaan verwacht je

   ```robotframework
   *** Settings ***
   Resource    ../resources/session.resource
   Resource    ../resources/auth.resource
   ```

2. Druk één keer Ctrl+Z. Alleen de nieuwe import verdwijnt. Kort de aanroep in tot `Log In As`. Zet de cursor direct achter As, druk Ctrl+Space en kies **Log In As Customer** met het pad naar auth.resource. Naam en import verschijnen samen. Ctrl+Z herstelt de korte naam én Settings.
3. Vervang de regel door `    Append To List    ${items}    ok`. Kies via Ctrl+. **Import Library · Collections**. Verwacht `Library    Collections` onder de bestaande Resource-regel. Gebruik Ctrl+Z en verwijder alleen het stukje ` List`. Druk direct achter To op Ctrl+Space en kies Append To List uit Collections. De argumenten blijven staan.
4. Sluit zonder opslaan om opnieuw te beginnen. Escape sluit een lijst zonder import.

Zie [Quick Fix](auto-import.md), [aanvullen](autocomplete.md), [FAQ](faq.md) en [problemen oplossen](troubleshooting.md).

## Gegevens en modellen
Deze versie zoekt lokaal en heeft geen AI-instelling of modelprovider nodig. Er wordt geen vraag of code naar een model gestuurd. De afzonderlijke ontwikkelproef werkt met gesimuleerde keuzes en een lokale testdubbel. De proef staat standaard uit, is alleen via het testsysteem bereikbaar en schakelt de testoptie na afloop uit. Zie de [onderzoeksuitkomst](../research/ai-evaluation.md).

## Importcontrole in 0.6.0
Dubbelklik op `%USERPROFILE%\RobotClaude-Test\0.6.0-c6374bf\Start.cmd` voor de [optionele controle en verwijderproef](configuration.md#importcontrole-vanaf-060). De bewaarde MVP 0.5.1 heeft deze instelling nog niet.

## Fix All in 0.7.0

Dubbelklik op `%USERPROFILE%\RobotClaude-Test\0.7.0-dcf4f9c\Start.cmd` om de geïsoleerde demo met RobotCode en Collections te openen. Gebruik bij een nieuwe installatie de [pakketinstallatie](installation.md). Volg de [proef met twee ontbrekende imports](auto-import.md#fix-all-missing-imports). Laat de statusbalk zichtbaar voor bevestigen en annuleren.
