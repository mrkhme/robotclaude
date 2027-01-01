# RobotCode 2.9.0 zonder tweede taalserver

Onderzoek voor de opvolging van [ADR 007](../decisions/ADR-007-python-product.md) bij RobotClaude 0.18.0. Er is geen architectuurbesluit genomen.

**Advies** Houd voorlopig de publieke diagnoses van de bestaande RobotCode-extensie als editorinvoer. Laat de RobotClaude-client die met de buffers doorgeven aan het lokale RobotClaude-proces. Python blijft verantwoordelijk voor de importkeuze en de wijziging. Hiervoor hoeft RobotClaude geen taalserver te starten. Een harde eis dat alle diagnoses via de RobotCode CLI komen, sluit deze editorroute uit.

## Twee routes

1. **RobotCode CLI** levert beide vereiste codes voor opgeslagen bestanden. Volgens de [analysehandleiding](https://robotcode.io/guides/cli/analyzing-code/) en [CLI-referentie](https://robotcode.io/reference/cli/) is analyse een aparte opdracht. De optionele analysecomponent is nodig. De losse Python-runtime van de demo bevat die niet. De geteste opdracht was `robotcode --root . --format json analyze code check.robot`. Exitcode 1 ging samen met bruikbare JSON. Die JSON is geen gestempeld RobotClaude-bestand voor `--diagnostics`. Er blijft een vertaalslag en controle op actualiteit nodig. `analyze code --read-from-stdin` gaf `No such option`. De gelijknamige optie bij `discover` dient voor testdetectie. Er is geen ondersteunde invoer voor meerdere gewijzigde buffers gevonden.
2. **Python** kan dezelfde `CodeAnalyzer` aanroepen als de CLI (zie `robotcode/analyze/code/cli.py` en `code_analyzer.py` in 2.9.0). In de genoemde documentatie is geen ondersteund publiek contract gevonden voor het aanleveren van buffers en het afwachten van actuele diagnoses via deze klassen. Direct gebruik koppelt RobotClaude aan de Python-implementatie en wijkt af van de gewenste CLI-grens.

**Projectcode** Beide routes kunnen bij analyse libraries en variabelenbestanden laden. Zie `get_library_doc` en `get_variables_doc` in `robotcode/robot/diagnostics/library_doc.py`. Een timeout voorkomt uitvoering niet. Geen van beide routes is aangetoond veilig voor automatische uitvoering op gebruikersprojecten onder de huidige projectafspraken. De proef gebruikte uitsluitend zelfgeschreven Robot-bestanden in een tijdelijke map.

## Waarnemingen

Windows x64, [geïsoleerde omgeving](robotcode-overlap.md) met RobotCode 2.9.0 inclusief analyze en Robot Framework 7.5.1. Beide routes meldden steeds `ResourceNotFound` op (2, 12). De start van `KeywordNotFound` was (6, 4), beide nulgebaseerd.

| Situatie | Meldt ontbrekend keyword? |
| --- | --- |
| Beginsituatie op schijf, CLI en Python | Ja |
| Alleen suitebuffer wijzigt Unknown in Known, daarna terug | Python eerst nee, daarna ja |
| Resourcebuffer definieert Unknown, hergebruik na alleen apply_full_change | Python ten onrechte ja |
| Zelfde analyzer na did_change en twee seconden wachten | Python nee |
| Nieuwe analyzer met gewijzigde resource vóór eerste analyse | Python nee |
| CLI terwijl resource alleen in geheugen is gewijzigd | Ja |
| Na opslaan van de resource | CLI en nieuwe analyzer nee |

De wachttijd was een proef. De importmanager gebruikt een timer van één seconde (`robotcode/robot/diagnostics/imports_manager.py`). Vast wachten garandeert geen actualiteit. De CLI maakte een lokale `.robotcode_cache` aan. Drie opeenvolgende CLI-processen kostten 1835, 677 en 745 ms. De eerste Python-run kostte 48 ms, de nieuwe analyzer met resourcebuffer 17 ms, exclusief interpreterstart, imports en constructie. Dit zijn losse metingen op een kleine fixture. De CLI per editorverzoek lijkt daarmee ongeschikt voor de [p95-doelen](performance.md) van 60 ms per bron en 250 ms voor Fix All.

## Hervatten

Het [architectuurvoorstel voor diagnose-invoer](../decisions/ADR-008-diagnose-invoer.md) werkt dit advies uit voor de CLI en de minimale VS Code-client. De keuze ligt nog voor.

Bespreek voor het architectuurvoorstel of publieke VS Code-diagnoses als editorinvoer zijn toegestaan. Bij een strikte CLI-grens blijven veilige analyse zonder projectcode, actuele invoer van alle buffers en responstijd open. Behoud tot die tijd de expliciete diagnose-invoer voor de zelfstandige CLI. Controleer de actuele stand van `unify-import-fixes` en bouw voort op de gedeelde importregels. Deze verkenning wijzigt de volgorde of implementatie niet.

## Proef herhalen

Voer het onderstaande script als tijdelijk bestand uit met `.venv/overlap/Scripts/python.exe -I <scriptpad>` uit de genoemde omgeving. Het print de tijdelijke map, tijden in milliseconden, CLI-exitcodes en diagnoseposities. De Python-proef gebruikt standaardinstellingen en onderzoekt geen profielselectie of gelijktijdige bewerkingen.

```python
import tempfile,os,json,subprocess,sys,time
from pathlib import Path
from robotcode.plugin import Application
from robotcode.analyze.config import AnalyzeConfig
from robotcode.analyze.code.code_analyzer import CodeAnalyzer, DocumentDiagnosticReport
from robotcode.robot.config.model import RobotBaseProfile
root=Path(tempfile.mkdtemp(prefix="RC-interfaces-"))
os.chdir(root)
print(root,flush=True)
suite=root/'check.robot'
res=root/'auth.resource'
base='*** Settings ***\nResource    auth.resource\nResource    absent.resource\n*** Test Cases ***\nCase\n    Known\n    Unknown\n'
src='*** Keywords ***\nKnown\n    No Operation\n'
suite.write_text(base,encoding='utf8')
res.write_text(src,encoding='utf8')
def cli():
 t=time.perf_counter()
 p=subprocess.run([Path(sys.executable).with_name('robotcode.exe'),'--root','.','--format','json','analyze','code',suite.name],capture_output=True,timeout=25)
 print('cli', round((time.perf_counter()-t)*1000,1),p.returncode,[(d['code'],d['range']['start']) for d in json.loads(p.stdout)['diagnostics'].get(suite.name,[])],flush=True)
def analyzer():
 return CodeAnalyzer(Application(),AnalyzeConfig().to_workspace_analysis_config(),RobotBaseProfile(),root)
def run(a):
 t=time.perf_counter()
 rows=[(d.code,d.range.start.line,d.range.start.character) for rep in a.run(paths=[suite]) if isinstance(rep,DocumentDiagnosticReport) for d in rep.items]
 print('api',round((time.perf_counter()-t)*1000,1), rows,flush=True)
if __name__=='__main__':
 for i in range(3):cli()
 a=analyzer()
 run(a)
 doc=a.workspace.documents.get_or_open_document(suite)
 doc.apply_full_change(1,base.replace('Unknown','Known'))
 run(a)
 doc.apply_full_change(2,base)
 run(a)
 resource=a.workspace.documents.get_or_open_document(res)
 resource.apply_full_change(1,src+'Unknown\n    No Operation\n')
 run(a)
 a.workspace.documents.did_change(a.workspace.documents,resource)
 time.sleep(2)
 run(a)
 cli()
 b=analyzer()
 b.workspace.documents.get_or_open_document(res).apply_full_change(1,src+'Unknown\n    No Operation\n')
 run(b)
 assert suite.read_text()==base and res.read_text()==src
 res.write_text(src+'Unknown\n    No Operation\n')
 cli()
 run(analyzer())
 print('generated', [x.name for x in root.iterdir()])
```
