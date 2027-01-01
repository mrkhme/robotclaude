# Versieonderzoek voor de alpha

Op 1 januari 2027 onderzocht met 0.20.0 uit broncommit a503ced, Windows x64 en Python 3.13.17. Dit onderzoek wijzigt de ondersteunde versies niet.

## Keuze van versies

Neem per alpha de nieuwste patch van de laatste drie stabiele minorreeksen van Robot Framework en RobotCode als kandidaten. Bevries de exacte testversies per release. Vraag de eerste gebruikers naar hun werkelijke combinaties en voeg bij behoefte een oudere bedrijfsversie toe. Een harde jaargrens pakt anders uit per product. [PyPI-downloads](https://packaging.python.org/en/latest/guides/analyzing-pypi-package-downloads/) meten geen actieve projecten of geïnstalleerde editorversies.

RobotCode levert de taalserver, diagnoses en eigen acties. De test gebruikt die via de bestaande publieke editorintegratie. De zelfstandige CLI vereist geen RobotCode-extensie. De onderzochte extensiemanifesten verklaren de volgende minima voor VS Code.

| RobotCode | engines.vscode |
| --- | --- |
| 2.7.0 | ^1.108.0 |
| 2.8.0 | ^1.127.0 |
| 2.9.0 | ^1.131.0 |

Daarom testen we [VS Code 1.131.0](https://code.visualstudio.com/updates/v1_131) als gemeenschappelijke ondergrens en 1.151.1 als huidige referentie. Deze steekproef dekt niet alle tussenversies.

## Zelfstandige CLI

| Robot Framework | pip check | Python-tests | check imports examples/demo |
| --- | --- | --- | --- |
| 7.3.2 | conflict | 110/111 | exit 0 |
| 7.4.2 | conflict | 110/111 | exit 0 |
| 7.5.1 | geslaagd | 111/111 | exit 0 |

Het wheel eist robotframework==7.5.1. De proef installeert het met --no-deps in een tijdelijke venv per versie onder .venv en controleert de metadata afzonderlijk. De opdracht geeft exitcode 1 als een controle faalt. Gebruik deze constructie uitsluitend voor onderzoek.

Op beide oudere versies geeft TestSuite.from_file_system bij login.robot.md in test_dry_run_and_model een KeyError voor md. De parser voor deze extensie ontbreekt. Vergelijk ook de [release-informatie van RF 7.5](https://github.com/robotframework/robotframework/blob/master/doc/releasenotes/rf-7.5.rst). Bij statische vergelijking van de drie PyPI-wheels met de AST-selectie uit scripts/standard.py ontbreken in beide oudere BuiltIn-modules Set Test Metadata en Set Task Metadata. De gegenereerde catalogus en status zijn op 7.5.1 gebaseerd. RobotCode levert BuiltIn-suggesties.

Houd voor de eerste alpha de analysekern op 7.5.1 in een eigen omgeving. Test gebruik met oudere doelprojecten afzonderlijk, inclusief projectinterpreter, versiespecifieke keywords en Markdown. Een geslaagde importcontrole rechtvaardigt nog geen ruimere pakketmetadata.

## Editorproef

De proef gebruikt een eigen profiel, extensiemap, demo en ontwikkelkopie per combinatie. Alleen de kopie verlaagt engines.vscode naar ^1.131.0. De host controleert de daadwerkelijk geladen versies. Robot Framework in de editorproef blijft 7.5.1. De twee tabellen vormen geen volledig cartesisch product.

| VS Code | RobotCode 2.7.0 | RobotCode 2.8.0 | RobotCode 2.9.0 |
| --- | --- | --- | --- |
| 1.131.0 | 18/18 | 18/18 | 18/18 |
| 1.151.1 | 18/18 | 18/18 | 18/18 |

De 18 controles omvatten status, publieke diagnoses, Quick Fix, aanvullen met en zonder Settings, bronwijzigingen, Undo en padherstel via CLI en editor. De huidige status noemt 2.7.0 en 2.8.0 nog onbeproefd. Behandel deze resultaten als bewijs voor de geselecteerde functies op de twee geteste editors.

Vóór verlaging van de pakketgrens moeten de gebruikte API’s tegen de oudere editor worden gecontroleerd (de huidige @types/vscode is 1.146.0), gevolgd door installatie en volledige hosttests van dezelfde verpakte kandidaat op beide editors. Behoud tot dan ^1.149.0 in het product en de pakketcontrole. Herhaal de matrix op de uiteindelijke broncommit.

Vergelijk de SHA-256 van de bestanden in elk profiel bij gelijktijdige builds. Een poging op 1.151.1 met een tussentijds opnieuw gebouwd wheel is buiten de vergelijking gehouden.

| Bestand | SHA-256 in de matrix |
| --- | --- |
| robotframework_robotclaude-0.20.0-py3-none-any.whl | B1AD4310F886A4877C6DB6D2E94D7100D23B0CC7ECCABC92C7B05BD4A778ACB0 |
| extension.js | 57CEE2D7476CA3D34BDF6C78E9904935B6B1C0B2338F1856C48D0FB4A1AF8868 |

## Herhalen

Gebruik PowerShell 7 in de projectroot na de normale ontwikkelinstallatie. Gebruik een vertrouwd uitgepakt Windows x64-archief van VS Code 1.131.0. De SHA-256 van het geteste Microsoft-archief is afcb7f2963cb69b8a251ee275b60da0b74bca70277c103deb029ca73c3a5381e. Installeer de referentieversie 1.151.1 op PATH. De scripts downloaden zo nodig de vergrendelde testafhankelijkheden en de gekozen RobotCode-extensie. Laat het testvenster op de voorgrond.

~~~powershell
npm run wheel
npm run runtime
npm run build
.venv\Scripts\python.exe -I scripts/compatibility.py
$editors = @{
    '1.131.0' = '.tools/compat131/editor/Code.exe'
    '1.151.1' = (Resolve-Path (Join-Path (Split-Path (Get-Command code.cmd).Source) '../Code.exe')).Path
}
foreach ($editor in $editors.Keys) {
    foreach ($rc in '2.7.0','2.8.0','2.9.0') {
        pwsh -NoProfile -File scripts/compatibility.ps1 -Code $editors[$editor] -Editor $editor -RobotCode $rc
        if ($LASTEXITCODE) { Write-Warning "Controleer VS Code $editor met RobotCode $rc" }
    }
}
~~~

De profielen blijven lokaal onder .vscode-test/compat-* voor diagnose. De eerste twee pogingen met oudere RobotCode-versies zijn afgebroken omdat het installatieoverzicht de gekopieerde Python-extensies miste. Een nieuwe scan van de eigen extensiemap bij de eerste start herstelt dit.

## Normale verificatie

npm run verify slaagde op een geïsoleerde kopie van a503ced met deze testwijzigingen, LF in de drie JSON-fixtures en de opruiming van het .robot.md-bestand na de Markdown-test uit de gelijktijdige graafwerkmap. Zonder die opruiming faalde de controle Unused in fixAll.cjs (52/53). Met opruiming slaagden alle 53 hosttests, 111 Python-tests, 43 clienttests, Robot-fixtures en statische controles. De opruiming en de regels voor regeleinden vallen onder het parallelle werk. De latere kernwijziging 3c015a7 is geen onderdeel van deze meting.
