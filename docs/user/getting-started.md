# RobotClaude testen op Windows

Open in Verkenner `%USERPROFILE%\RobotClaude-Test`. Gebruik de map `0.14.0-0b075a2` uit [het pakketverslag](../research/auto-remove.md). Laat de map op die plek staan. De instellingen verwijzen naar de eigen interpreter. Voor een losse VSIX volg je [installatie](installation.md).

Dubbelklik op **Start.cmd**. Dit opent de map `demo` en het bestand `tests/demo.robot` in VS Code Desktop met eigen profiel en extensies. Verschijnt **Restricted Mode**, kies dan in de blauwe balk **Manage** en vertrouw alleen de bekende map `C:\Users\Mark Henneman\RobotClaude-Test\0.14.0-0b075a2\demo` via **Trust**. Laat de bovenliggende map buiten de keuze. Zonder mapvertrouwen start de kern niet. Wacht op RobotCode 2.9.0. Controleer met Ctrl+Shift+P → **RobotClaude: Status** of RobotClaude 0.14.0 en de beheerde kern beschikbaar zijn.

Voor RobotCode en de terminal staat in de testmap `python\python.exe` met Python 3.13.17 en Robot Framework 7.5.1. De extensie gebruikt haar eigen kopie van de kern in de profielopslag. In `demo\pyproject.toml` delen editor en CLI deze [catalogus](configuration.md).

```toml
[tool.robotclaude]
libraries = [{ name = "Collections", libdoc = "Collections.json" }]
```

## Vier imports uitproberen

1. Plak onder Create List een regel met vier spaties en `Log In As Customer`. Zet de cursor op de onderstreepte naam en druk Ctrl+. Kies **Import Resource · ../resources/auth.resource**. De aanroep blijft staan en de onderstreping verdwijnt. Bovenaan verwacht je

   ```robotframework
   *** Settings ***
   Resource    ../resources/session.resource
   Resource    ../resources/auth.resource
   ```

2. Druk één keer Ctrl+Z. Alleen de nieuwe import verdwijnt. Kort de aanroep in tot `Log In As`. Zet de cursor direct achter As, druk Ctrl+Space en kies **Log In As Customer** met het pad naar auth.resource. Naam en import verschijnen samen. Ctrl+Z herstelt de korte naam én Settings.
3. Vervang de regel door `    Append To List    ${items}    ok`. Kies via Ctrl+. **Import Library · Collections**. Verwacht `Library    Collections` onder de bestaande Resource-regel. Gebruik Ctrl+Z en verwijder alleen het stukje ` List`. Druk direct achter To op Ctrl+Space en kies Append To List uit Collections. De argumenten blijven staan.
4. Sluit zonder opslaan om opnieuw te beginnen. Escape sluit een lijst zonder import.

## Dezelfde demo in de terminal

Open PowerShell in de testmap naast Start.cmd en voer uit.

```powershell
.\CLI.cmd
.\CLI.cmd --format json
$LASTEXITCODE
```

Verwacht **Geen importmeldingen gevonden.**, daarna `{"complete":true,"errors":[],"findings":[],"schemaVersion":1}` en code 0. De opdracht voert `robotclaude check imports` uit op de opgeslagen demo.

Voor een zichtbare bevinding voeg je direct onder de bestaande Resource-regel `Resource    ../resources/auth.resource` toe. Laat de testcase ongewijzigd. Zet de [importcontrole](configuration.md) aan. De editor meldt na verwerking dat geen gebruik is gevonden. Vóór opslaan blijft de CLI stil over die regel. Sla op met Ctrl+S en herhaal de JSON-opdracht. Verwacht `no_usage_found` op regel 3 van `tests/demo.robot` en code 1. Verwijder alleen de toegevoegde regel, sla op en controleer opnieuw op code 0. Zet de optionele controle weer uit.

Sluit het testvenster en dubbelklik opnieuw op **Start.cmd**. Herhaal de eerste Quick Fix, Ctrl+Z en de terminalcontrole. Zie ook [Fix All](auto-import.md#fix-all-missing-imports), [aanvullen](autocomplete.md), [CLI](cli.md), [FAQ](faq.md) en [problemen oplossen](troubleshooting.md).

## Gegevens en modellen
Deze versie zoekt lokaal en heeft geen AI-instelling of modelprovider nodig. Er wordt geen vraag of code naar een model gestuurd. De afzonderlijke ontwikkelproef werkt met gesimuleerde keuzes en een lokale testdubbel. De proef staat standaard uit, is alleen via het testsysteem bereikbaar en schakelt de testoptie na afloop uit. Zie de [onderzoeksuitkomst](../research/ai-evaluation.md).

## Conversie en impact in 0.9.0

Open de ongewijzigde demo. Kies **RobotClaude: Suiteafhankelijkheden** via Ctrl+Shift+P. Volg het pad van demo.robot via session.resource naar indirect.resource. Sluit het diagram. Voor twee suites en een losse cyclus gebruik je het [voorbeeld routes](dependencies.md).

Voer naast Start.cmd in PowerShell uit om de omzetting te bekijken.

```powershell
Push-Location .\demo
..\python\Scripts\robotclaude.exe convert tests/demo.robot
Pop-Location
```

Kies in de editor **RobotClaude: Robot en Markdown wisselen**. In de diff staat rechts demo.robot.md met de kop demo en de oorspronkelijke Settings in HTML-commentaar. Kies **Bestand wisselen**. Controleer met Ctrl+Shift+V dat de stappen zichtbaar blijven. Sluit de preview, keer terug naar het bestand en druk eenmaal Ctrl+Z. Open zo nodig tests/demo.robot opnieuw. Controleer of alleen dat oorspronkelijke bestand aanwezig is. Zie [eigen uitleg toevoegen](robot-markdown.md).

## Eerdere testversies

De vorige gedeelde kern staat in `%USERPROFILE%\RobotClaude-Test\0.8.0-d81b776`.

De MVP staat in `%USERPROFILE%\RobotClaude-Test\0.5.1-ade27e9`. Bewaar de proefversies 0.5.0 apart.

## Importcontrole in 0.6.0
Dubbelklik op `%USERPROFILE%\RobotClaude-Test\0.6.0-c6374bf\Start.cmd` voor de [optionele controle en verwijderproef](configuration.md#importcontrole-vanaf-060). De bewaarde MVP 0.5.1 heeft deze instelling nog niet.

## Fix All in 0.7.0

Dubbelklik op `%USERPROFILE%\RobotClaude-Test\0.7.0-dcf4f9c\Start.cmd` om de geïsoleerde demo met RobotCode en Collections te openen. Volg de [proef met twee ontbrekende imports](auto-import.md#fix-all-missing-imports). Laat de statusbalk zichtbaar voor bevestigen en annuleren.

## Projectbrede imports

Maak in een kopie van de demo het bestand resource/n1/s1/login.resource met de volgende tekst. Sla het op en sluit het.

~~~robotframework
*** Keywords ***
Deep Login
    No Operation
~~~

Maak tests/login.robot met deze inhoud. Maak ook other/sub/caller.resource met dezelfde inhoud en vervang daar Test Cases door Keywords.

~~~robotframework
*** Test Cases ***
Example
    Deep Login
~~~

Kies Ctrl+. op Deep Login. Verwacht onder Settings de regel `Resource    ../resource/n1/s1/login.resource` vanuit de suite en `Resource    ../../resource/n1/s1/login.resource` vanuit de resource. Herstel met Ctrl+Z. Probeer ook Ctrl+Space achter Deep Log en daarna Fix All op de volledige naam. Controleer de diff en herstel steeds met één Undo. Een .robot met alleen geldige resource-inhoud mag eveneens als bron dienen. Suites met tests of taken blijven uitgesloten als bron.

## Zichtbare keywords

Open in de demo tests/demo.robot. Typ op een nieuwe ingesprongen regel Start Ses en druk Ctrl+Space. RobotCode kent Start Session via de bestaande Resource-import. Een geïnstalleerde library zonder import is daarmee nog niet zichtbaar. De [geïsoleerde proef](../developer/keyword-discovery.md) toont dit met Probe Visible en Probe Unused. Sluit de lijst met Escape en herstel je invoer.

## Automatische catalogus

Gebruik vanaf 0.11.0 een lege vertrouwde testmap in het geïsoleerde profiel met de eigen python/python.exe. Laat robotclaude.libraries, pyproject.toml en Libdoc-bestanden weg. Maak tests/automatic.robot en sla het volgende op.

~~~robotframework
*** Test Cases ***
Example
    ${items}=    Create List
    Append To List    ${items}    ok
    Log    ok
~~~

Kies **RobotClaude: Catalogus vernieuwen** via Ctrl+Shift+P. Controleer de vermelding van Robot Framework 7.5.1. Ctrl+. op Append To List biedt Collections. Na keuze staat onder Settings precies `Library    Collections`. Ctrl+Z herstelt het document. Probeer ook Ctrl+Space achter Append To. Bij Log blijft BuiltIn impliciet.

## Een verdwenen resource herstellen

Maak vanaf 0.12.0 in een kopie van de demo tests/repair.robot met de volgende inhoud.

~~~robotframework
*** Settings ***
Resource    oud.resource    # bewaar

*** Test Cases ***
Example
    Repair Alpha
    Repair Beta
    Repair Gamma
    Repair Delta
~~~

Maak resources/authentication.resource met een Keywords-sectie. Zet elk van de vier namen hierboven op een eigen regel zonder inspringing en zet onder elke naam vier spaties en No Operation. Sla beide bestanden op. Kies Ctrl+. op oud.resource en controleer dat de keuze voor ../resources/authentication.resource alle vier namen toont. Na keuze blijft het commentaar staan. Ctrl+Z herstelt het oude pad.

Verplaats de eerste twee definities naar resources/first.resource en de laatste twee naar resources/last.resource, elk met een eigen Keywords-sectie. Voeg in de test een stap `Convert To Upper Case    value` toe. Kies Fix All Missing Imports. Vink met Spatie beide resources en String aan en bevestig met Enter. Controleer in de diff de twee Resource-regels en één Library-regel. Bevestig en herstel met één Ctrl+Z. Bij meerdere onbekende paden krijg je een keuze per regel. Laat de selectie leeg om die regel over te slaan. Escape breekt alles af.

De controle is conservatief. Bij variabelen in het doel of in de nieuwe bronketen, dynamische aanroepen of een naamconflict kan herstel vervallen. Controleer ook zelf of de gekozen bron dezelfde bedoeling heeft.

## Externe keywords

Typ in de testmap op een ingesprongen regel New Browser. Kies **RobotClaude: Catalogus** en daarna **Externe keywords zoeken**, of start **RobotClaude: Externe keywords zoeken** direct. Typ New Brow. In de geïsoleerde demo zie je New Browser, Browser, robotframework-browser 19.3.1, de bron op PyPI en afwezig. Probeer Open Browser om twee afzonderlijke bronnen te zien.

Ontbreekt een controleerbare interpreter, dan staat er onbekend. Een lokale versie kan andere keywords hebben. De lijst geeft informatie en verandert geen bestanden. Een externe treffer leidt niet tot een import via Ctrl+., Ctrl+Space of Fix All. Escape sluit de lijst.

## Automatisch opruimen

Open vanaf 0.14.0 met Start.cmd de geïsoleerde demo. Zet in de werkruimte Auto Save uit, schakel `robotclaude.unusedImports.enabled` in en zet `robotclaude.unusedImports.autoRemove` op `off`. Sla dit op als `tests/idle.robot`.

```robotframework
*** Settings ***
# robotclaude.unusedImports.autoRemove: off
Library    Collections
Resource    ../resources/auth.resource

*** Test Cases ***
Idle
    No Operation
    Log In As Customer
```

Begin elke proef met deze tekst, kies de stand in de werkruimte, ga terug naar de suite en wacht twee seconden. Verwijder de hele regel met Log In As Customer.

1. Bij `off` blijft de Resource ook na Ctrl+S staan. Controleer met Ctrl+. de preview en annuleer.
2. Bij `immediate` verdwijnt de Resource na een korte typestop.
3. Bij `onManualSave` verdwijnt de Resource pas met Ctrl+S.
4. Bij `onAutoSave` zet je vooraf Auto Save op afterDelay of onFocusChange. Wacht op de opslag of ga naar een ander tabblad.

Collections en de commentaarregel blijven steeds staan. Druk na een automatische verwijdering in de suite één keer op Ctrl+Z om de Resource te herstellen. De volgende automatische opslag laat de herstelde regel staan. Zet beide instellingen en Auto Save na de proef terug.
