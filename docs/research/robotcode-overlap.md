# Reikwijdte van RobotCode 2.9.0 op Windows x64

## Afbakening van stap 12 op 1 januari 2027

De [twee editorproeven met 0.18.0](fix-all.md#beginsituatie-van-stap-12-op-1-januari-2027) gebruikten publieke diagnoses en `vscode.executeCodeActionProvider`. In de opdrachten van het geïsoleerde RobotCode-manifest stond geen opdracht met fix, import of repair in de opdracht-ID. De basis-CLI weigerde `analyze` met exit 2. Bij herhaling van de onderstaande CLI-proef met `--collect-unused` telde de optionele analyzer zeven bestanden, vier fouten, vier waarschuwingen en twee informatieve meldingen (exit 7). Robocop eindigde met exit 1.

| Opdracht | Waarneming en aanvulling |
| --- | --- |
| Missing | RobotCode bood Create Keyword voor Reset Account en meldde onbekende aanroepen. RobotClaude kiest met de gebruiker bestaande bronnen en toont dekking en conflicten. |
| Broken | RobotCode meldde ResourceNotFound in beide interfaces. De twee Herstel Resource-acties op de padcel kwamen van RobotClaude. Een passende vervanging of veilige verwijdering blijft een aanvullende beslissing. |
| Unused | De analyzer meldde ongebruikte definities. Robocop meldde DUP04 en DUP05 bij dubbele imports en alleen DOC03, SPC03 en DOC02 in idle.robot. Gebruik de bestaande RobotClaude-controle per importregel. |
| All | De onderzochte routes boden geen gezamenlijke correctie van de drie soorten importproblemen. Hergebruik de meldingen en bereken één voorstel in Python. |

## Oorspronkelijke vergelijking

31 december 2026. Alleen deze versie is onderzocht. De [editorproef](robotcode-compatibility.md) gebruikt VS Code 1.151.1, de [pakketproef](fix-all.md) daarnaast RobotClaude 0.7.0. De CLI-proef hieronder draait apart met Python 3.13.17 en Robot Framework 7.5.1. Meet opnieuw bij een andere versie.

## Herhaalbare CLI-proef op vertrouwde invoer

Kopieer [de demo](../../examples/demo) naar een lege map onder `.venv/overlap/demo`. Voeg twee suites toe in de kopie. Behoud de bestaande demo en de vier resources. Gebruik bij beide suites een Settings-sectie, dan een Test Cases-sectie met één test.

- `tests/idle.robot` importeert Resource `../resources/auth.resource` en Library `Collections`. De enige stap is `No Operation`.
- `tests/issues.robot` importeert tweemaal Resource `../resources/admin.resource`, daarna Resource `missing.resource` en tweemaal Library `Collections`. De drie stappen zijn `Log` zonder argument, `Log In As Customer` en `Invalid Keyword`.

```powershell
.venv/Scripts/python.exe -I -m venv .venv/overlap
.venv/overlap/Scripts/python.exe -I -m pip --isolated install --only-binary=:all: "robotcode[analyze,lint]==2.9.0" "robotframework==7.5.1"
Push-Location .venv/overlap/demo
../../Scripts/robotcode.exe --help
../../Scripts/robotcode.exe --root . analyze code --collect-unused tests resources
../Scripts/robotcode.exe --root . analyze code tests resources
../Scripts/robotcode.exe --root . analyze code --collect-unused tests resources
../Scripts/robocop.exe check --skip-gitignore tests resources
Pop-Location
```

De basis-CLI bood alleen config en profiles. De aanroep van analyze eindigde met code 2 wegens ontbrekend commando. Met robotcode-analyze 2.9.0 gaf een aanvankelijke scan van `.` nul bestanden door de genegeerde proefmap. Met expliciete root en paden zijn zeven bestanden beoordeeld. Zonder de schakelaar waren er vier fouten en twee informatieve meldingen (exit 5). Met de schakelaar kwamen er drie waarschuwingen KeywordNotUsed op definities en één VariableNotUsed bij (exit 7). Geen melding op de ongebruikte importregels van idle.robot. De extra lint installeerde Robocop 9.6.1 met eigen commando. Dat gaf 23 meldingen (exit 1), waaronder DUP04 en DUP05 op de dubbele imports en alleen DOC03, SPC03 en DOC02 in idle.robot.

## Besluit per gedrag

De VS Code-extensie levert zelf de taalserver. De optionele CLI in de aparte venv verandert die installatie niet. Controleer in `d-biehl.robotcode-2.9.0/bundled/libs/robotcode/language_server/robotframework/parts/` de onderstaande modules. De bron dient alleen als bewijs. De integratie gebruikt publieke VS Code-interfaces.

| Gedrag | Publiek aanroeppunt en waarneming | Keuze |
| --- | --- | --- |
| Onbekende naam, argumenten, ontbrekende en dubbele imports | VS Code Diagnostics en analyze code geven onder andere KeywordNotFound, DataError, ResourceNotFound, ResourceAlreadyImported en LibraryAlreadyImported in de proef | Laat deze meldingen bij RobotCode. Gebruik uitsluitend de actuele KeywordNotFound voor het aanbieden van herstel. |
| Ongebruikte definitie of variabele | diagnostics.py en analyze code --collect-unused rapporteren de definitie. Een ongebruikte definitie zegt niets beslissends over andere namen uit dezelfde resource. | Verwijs voor die diagnose naar RobotCode. Beoordeel aanvullend per importregel direct en indirect gebruik en onzekerheid. Toon alleen bij expliciete keuze een verwijderdiff. |
| Zichtbare keywords | CompletionItemProvider en completion.py gebruiken onder meer self.namespace.keywords. Check Connection is via session.resource bereikbaar en gaf geen fout. | Laat zichtbare definities aan RobotCode. Voeg alleen kandidaten met een benodigde import toe. |
| Ontbrekende import en gezamenlijk herstel | CodeActionProvider bood Create Keyword. code_action_quick_fixes.py en code_action_refactor.py bieden onder meer aanmaken en extraheren, geen keuze van bestaande gesloten bron met gecombineerde imports. Workspace Symbols miste gesloten bronnen en hield verouderde locaties vast. | Behoud de aanvullende bronkeuze, completion met import en Fix All met diff. Gebruik de lokale catalogus voor gesloten bronnen en laat de bestaande acties staan. |

De help van analyze code vermeldt laden van libraries en variabelebestanden. Roep deze CLI daarom uitsluitend voor vertrouwde proeven aan. De alleen-lezen importcontrole leest bronbestanden en lokale Libdoc-JSON en voert geen projectcode uit. Deze vergelijking geeft geen vrijgave voor nieuwe functies uit items 8 of 11.

## Opslaan en ongebruikte imports in 0.14.0

Met VS Code 1.151.1 en RobotCode 2.9.0 gaf `vscode.executeCodeActionProvider` voor Source op de Resource-regel van een geïsoleerde suite geen acties. Na handmatig opslaan bleven de ongebruikte Resource en Collections staan. Zie de hosttest in [automatic.cjs](../../integration-tests/host/automatic.cjs).

In de geïsoleerde CLI-proef met alleen No Operation gaf `robotcode --root . analyze code --collect-unused tests/idle.robot` nul fouten, waarschuwingen en informatieberichten (exit 0). `robocop check --skip-gitignore tests/idle.robot` meldde alleen DOC03, SPC03 en DOC02 (exit 1). De basis-CLI bood alleen config en profiles in deze proef. Voor deze combinatie vonden we geen publieke opruimactie. RobotClaude hergebruikt de bestaande importcontrole en de opslagreden van VS Code. RobotCode blijft verantwoordelijk voor de eigen diagnoses.

## Herhaling voor het Python-product op 1 januari 2027

De geïsoleerde analyze-proef hierboven met --collect-unused gaf opnieuw zeven bestanden, vier fouten, vier waarschuwingen en twee informatieve meldingen. Op issues.robot stonden ResourceNotFound op 4:13 en KeywordNotFound op 11:5 en 12:5. Robocop gaf 23 meldingen. De publieke help van analyze code biedt --load-library-timeout voor libraries en variabelebestanden. Een tijdslimiet sluit uitvoering niet uit. Lint levert geen gelijkwaardige betrouwbare diagnoses voor deze acties. Er is geen veilige algemene automatische invoerroute aangetoond.

De ontwikkelhost met RobotCode 2.9.0 gaf via getDiagnostics twee KeywordNotFound-meldingen op de getypte/geplakte fixture en via de actieprovider onder meer Create Keyword. Gesloten definities ontbraken in Workspace Symbols en na hernoemen bleven oude locaties zichtbaar. Gebruik de publieke bron, code en het bereik uit de editor. Laat een terminalgebruiker actuele diagnoses expliciet aanleveren waar vereist. Roep analyze niet aan op een gebruikersproject en meld ontbrekende invoer. Een projectstempel detecteert latere wijzigingen en bewijst op zichzelf de herkomst van aangeleverde diagnoses niet.
