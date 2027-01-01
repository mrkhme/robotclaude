# RobotClaude testen op Windows

Open in Verkenner `%USERPROFILE%\RobotClaude-Test`. Gebruik de map `0.20.0-<korte broncommit>` uit [het pakketverslag](../research/project-graph.md). Laat de map op die plek staan. De instellingen verwijzen naar de eigen interpreter. Voor een losse VSIX volg je [installatie](installation.md).

Dubbelklik op **Start.cmd**. Dit opent de map `demo` en het bestand `tests/demo.robot` in VS Code Desktop met eigen profiel en extensies. Verschijnt **Restricted Mode**, kies dan in de blauwe balk **Manage** en vertrouw alleen de bekende map `demo` naast Start.cmd via **Trust**. Laat de bovenliggende map buiten de keuze. Zonder mapvertrouwen start de kern niet. Wacht op RobotCode 2.9.0. Controleer met Ctrl+Shift+P → **RobotClaude: Status** of RobotClaude 0.20.0 en de beheerde kern beschikbaar zijn.

Voor RobotCode en de terminal staat in de testmap `python\python.exe` met Python 3.13.17 en Robot Framework 7.5.1. De extensie gebruikt haar eigen kopie van de kern in de profielopslag. Voor Collections gebruiken de editor en de CLI de [standaardcatalogus](configuration.md). De demo heeft geen Collections.json of pyproject.toml nodig.

## Nieuwe terminal vanaf 0.18.0

Open in de demo via Terminal → New Terminal een nieuwe PowerShell. Voer onderstaande opdrachten uit zonder een omgeving te activeren.

    Get-Location
    Get-Command robotclaude
    robotclaude
    robotclaude --help
    robotclaude --version
    robotclaude check imports .
    $LASTEXITCODE

De werkmap is demo. Get-Command wijst naar `python\Scripts\robotclaude.exe` in de testmap naast Start.cmd. Verwacht tweemaal dezelfde voorbeelden, versie 0.20.0, geen importmeldingen en exitcode 0. Sluit de terminal en het venster en herhaal na Start.cmd. CLI.cmd blijft beschikbaar voor de vaste importcontrole. Zie de [CLI-handleiding](cli.md) voor voorstellen en de vereiste RobotCode-invoer.

## Uitgebreide demo

Open `workshop/tests/shop/orders.robot`. Volg de import naar `resources/shop/orders.resource` en vandaar naar `../common/checks.resource`. Ook `workshop/tests/finance.robot` gebruikt die gedeelde controles. De vier tests werken zonder externe diensten.

- Typ onder de laatste stap vier spaties en `Return Or`. Kies via Ctrl+Space **Return Order** en voeg na vier spaties `ORD-303` toe. Verwacht `Resource    ../../resources/shop/returns.resource`. Sluit zonder opslaan.
- Verander in orders.robot het pad in `../../resources/orders.resource`. Kies **Fix All Missing Imports**. Het segment `shop/` komt terug. Ctrl+Z herstelt het verkeerde pad. Sluit zonder opslaan.
- Typ op een nieuwe ingesprongen regel `Connect To Data` of `Open Conn`. Zoek in Ctrl+Space naar DatabaseLibrary of SSHLibrary. Controleer de installatie- en importstatus. Escape sluit de lijst. De demo installeert beide libraries niet.
- In de oorspronkelijke demo gebruikt tests/demo.robot **Check Connection** via session.resource. De indirecte import blijft daarom nodig, ook als session.resource zelf alleen Log aanroept.

## Een onopgeslagen resource testen

Zet Auto Save uit. Voeg in `tests/demo.robot` onder Create List vier spaties en `Log In As Customer` toe. Wacht op de onderstreping van RobotCode. Voeg onderaan in de al geïmporteerde `resources/session.resource` dit keyword toe zonder op te slaan.

```robotframework
Log In As Customer
    No Operation
```

Ga terug naar de suite en kies direct **Fix All Missing Imports**. Ook als de oude onderstreping nog zichtbaar is, mag er geen import van auth.resource bijkomen. De CLI leest alleen opgeslagen tekst. Sluit beide bestanden zonder opslaan en herstel de eerdere instelling voor Auto Save.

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

Voor een zichtbare bevinding voeg je direct onder de bestaande Resource-regel `Resource    ../resources/auth.resource` toe. Laat de testcase ongewijzigd. Zet de [importcontrole](configuration.md) aan. De editor meldt na verwerking dat geen gebruik is gevonden. Vóór opslaan blijft de CLI stil over die regel. Sla op met Ctrl+S en herhaal de JSON-opdracht. Verwacht `no_usage_found` op regel 3 van `tests/demo.robot` en code 1. Verwijder alleen de toegevoegde regel, sla op en controleer opnieuw op code 0. Herstel de oorspronkelijke instelling voor importcontrole.

Sluit het testvenster en dubbelklik opnieuw op **Start.cmd**. Herhaal de eerste Quick Fix, Ctrl+Z en de terminalcontrole. Zie ook [Fix All](auto-import.md#fix-all-missing-imports), [aanvullen](autocomplete.md), [CLI](cli.md), [FAQ](faq.md) en [problemen oplossen](troubleshooting.md).

## Gegevens en modellen
Deze versie zoekt lokaal en heeft geen AI-instelling of modelprovider nodig. Er wordt geen vraag of code naar een model gestuurd. De afzonderlijke ontwikkelproef werkt met gesimuleerde keuzes en een lokale testdubbel. De proef staat standaard uit, is alleen via het testsysteem bereikbaar en schakelt de testoptie na afloop uit. Zie de [onderzoeksuitkomst](../research/ai-evaluation.md).

## Projectdiagram en conversie

1. Open in de ongewijzigde demo `tests/demo.robot`. Druk Ctrl+Shift+P en kies **Create dependency graph**. Druk tweemaal Enter voor **Files** en **-1 All dependencies**. VS Code opent `.graphs/project-files-depth-all.md`. Zoek in het Mermaid-blok naar **demo**, **session**, **indirect** en de losse resource **auth**.
2. Rechtsklik in de Explorer op `tests/demo.robot`. Kies **Create dependency graph → Keywords → 2 Up to 2 steps**. VS Code opent `.graphs/tests-demo-keywords-depth-2.md`. Verwacht **demo → session → indirect** met **Start Session** op de eerste pijl. De suite roept **Check Connection** indirect aan. Dat keyword komt dus niet op de pijl van session naar indirect. De losse resource auth en de workshop ontbreken.
3. Voer in de geïntegreerde terminal vanuit `demo` de opdracht `robotclaude graph . --dependencies tests/demo.robot --level keywords --depth 2 --usage` uit. Vergelijk de tekst met het tweede diagram. Voeg `--exclude-resource resources/indirect.resource` toe om alleen demo en session te zien. Voor twee suites en een losse cyclus gebruik je het [voorbeeld routes](dependencies.md).

Voer naast Start.cmd in PowerShell uit om de omzetting te bekijken.

```powershell
Push-Location .\demo
..\python\Scripts\robotclaude.exe convert tests/demo.robot
Pop-Location
```

Kies in de editor **RobotClaude: Robot en Markdown wisselen**. In de diff staat rechts demo.robot.md met de kop demo en de oorspronkelijke Settings in HTML-commentaar. Kies **Bestand wisselen**. Controleer met Ctrl+Shift+V dat de stappen zichtbaar blijven. Sluit de preview, keer terug naar het bestand en druk eenmaal Ctrl+Z. Open zo nodig tests/demo.robot opnieuw. Controleer of alleen dat oorspronkelijke bestand aanwezig is. Zie [eigen uitleg toevoegen](robot-markdown.md).

## Eerdere testversies

De vorige importversie staat in %USERPROFILE%\RobotClaude-Test\0.17.1-3e04a01. De vorige gedeelde kern staat in `%USERPROFILE%\RobotClaude-Test\0.8.0-d81b776`.

De MVP staat in `%USERPROFILE%\RobotClaude-Test\0.5.1-ade27e9`. Bewaar de proefversies 0.5.0 apart.

## Importcontrole in 0.6.0
Volg in de huidige demo de [proef met twee ontbrekende imports](auto-import.md#fix-all-missing-imports). Eén Ctrl+Z herstelt beide regels.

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

Kies Ctrl+. op Deep Login. Verwacht onder Settings de regel `Resource    ../resource/n1/s1/login.resource` vanuit de suite en `Resource    ../../resource/n1/s1/login.resource` vanuit de resource. Herstel met Ctrl+Z. Probeer ook Ctrl+Space achter Deep Log en daarna Fix All op de volledige naam. Controleer de imports en herstel steeds met één Undo. Een .robot met alleen geldige resource-inhoud mag eveneens als bron dienen. Suites met tests of taken blijven uitgesloten als bron.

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

Kies **RobotClaude: Catalogus vernieuwen** via Ctrl+Shift+P. Controleer de vermelding van Robot Framework 7.5.1. Ctrl+. op Append To List biedt Collections. Na keuze staat onder Settings precies `Library    Collections`. Ctrl+Z herstelt het document. Probeer ook Ctrl+Space achter Append To L. Bij Log blijft BuiltIn impliciet.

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

Verplaats de eerste twee definities naar resources/first.resource en de laatste twee naar resources/last.resource, elk met een eigen Keywords-sectie. Voeg in de test een stap `Convert To Upper Case    value` toe. Kies Fix All Missing Imports. Vink met Spatie beide resources en String aan en bevestig met Enter. Controleer de twee Resource-regels en één Library-regel. Herstel met één Ctrl+Z. Bij meerdere onbekende paden krijg je een keuze per regel. Laat de selectie leeg om die regel over te slaan. Escape breekt alles af.

De controle is conservatief. Bij variabelen in het doel of in de nieuwe bronketen, dynamische aanroepen of een naamconflict kan herstel vervallen. Controleer ook zelf of de gekozen bron dezelfde bedoeling heeft.

## Externe keywords

Typ in tests/demo.robot op een nieuwe ingesprongen regel `New Brow`. Druk zo nodig Ctrl+Space. Kies **New Browser** uit Browser. De lijst toont dat de library nog niet is geïmporteerd en in deze demo afwezig is. Je krijgt de volledige naam én `Library    Browser`. RobotCode kan de ontbrekende installatie melden. Ctrl+Z herstelt de prefix en Settings.

Met **RobotClaude: Catalogus** controleer je de pakketnaam, referentieversie, herkomst en lokale status. Bij een onbekende interpreter blijft de installatie onbekend. Lokale gegevens gaan voor. Probeer ook Open Browser voor gelijknamige treffers. Quick Fix en Fix All gebruiken alleen bevestigde bronnen. RobotClaude installeert niets.

## Vier importopdrachten vanaf 0.19.0

Maak in de geïsoleerde demo `tests/varianten.robot` met de volgende inhoud. De standaardcatalogus en de meegeleverde interpreter volstaan.

```robotframework
*** Settings ***
Resource    old/auth.resource
Library    String

*** Test Cases ***
Example
    Log In As Customer
    ${items}=    Create List
    Append To List    ${items}    ok
```

Wacht na elke stap op RobotCode. Kies via rechtsklik → RobotClaude telkens één opdracht en herstel de begintekst met één Ctrl+Z.

- **Fix All Missing Imports** wijzigt het pad in `../resources/auth.resource` en voegt `Library    Collections` toe. String blijft staan.
- **Fix All Broken Imports** wijzigt alleen het pad.
- **Fix All Imports** herstelt het pad, voegt Collections toe en verwijdert String.
- **Fix All Unused Imports** laat bij het kapotte pad alles staan. Corrigeer eerst het pad en herhaal. Alleen String verdwijnt.

Sluit het testbestand zonder wijzigingen te bewaren.

## Automatisch opruimen

### New Browser verwijderen in 0.17.1

Controleer in de werkruimte of `robotclaude.unusedImports.enabled` aan staat en kies `immediate` voor `robotclaude.unusedImports.autoRemove`. Open `tests/demo.robot` en typ onder de laatste stap op een nieuwe regel vier spaties en `New Brow`. Kies met Ctrl+Space **New Browser** uit Browser. Onder Settings verschijnt `Library    Browser`. Het pakket ontbreekt in deze demo, dus RobotCode kan een fout melden.

Wacht een seconde. Selecteer alleen de nieuwe aanroep en wis die met Delete. Na ongeveer een seconde verdwijnt alleen de Browser-import. Ctrl+Z herstelt de import en waar mogelijk de aanroep. Sluit zonder opslaan en herstel de instellingen.

### Overige standen

Open vanaf 0.14.0 met Start.cmd de geïsoleerde demo. Zet in de werkruimte Auto Save uit, controleer of `robotclaude.unusedImports.enabled` aan staat en zet `robotclaude.unusedImports.autoRemove` op `off`. Sla dit op als `tests/idle.robot`.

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

1. Bij `off` blijft de Resource ook na Ctrl+S staan. Kies met Ctrl+. **RobotClaude · Import verwijderen** en herstel met Ctrl+Z.
2. Bij `immediate` verdwijnt de Resource na een korte typestop.
3. Bij `onManualSave` verdwijnt de Resource pas met Ctrl+S.
4. Bij `onAutoSave` zet je vooraf Auto Save op afterDelay of onFocusChange. Wacht op de opslag of ga naar een ander tabblad.

Collections en de commentaarregel blijven steeds staan. Druk na een automatische verwijdering in de suite één keer op Ctrl+Z om de Resource te herstellen. Bij immediate kan dezelfde Undo ook de aanroep terugzetten. Probeer de markering ook op de importregel zelf, na vier spaties. De volgende automatische opslag laat de herstelde regel staan. Zet beide instellingen en Auto Save na de proef terug.
