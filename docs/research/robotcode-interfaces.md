# RobotCode 2.9.0 zonder tweede taalserver

Onderzoek voor de opvolging van [ADR 007](../decisions/ADR-007-python-product.md) bij RobotClaude 0.18.0. Het latere besluit staat in [ADR 008](../decisions/ADR-008-diagnose-invoer.md).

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

## Hercontrole bij stap 12a op 1 januari 2027

**Editor.** De [pakketproef van 0.19.0](fix-all.md#pakketproef-0190) met broncommit `21c1ebd` leverde 52 geslaagde hosttests. In het log van [de padherstelproef](../../integration-tests/host/repair.cjs) stond voor zowel de suite als de resource `ResourceNotFound` op (1, 12) en `KeywordNotFound` voor Repair Alpha op (5, 4). De actieprovider bood bij dat keyword onder meer Create Keyword. De vier opdrachten, conflictkeuze en Undo zijn in diezelfde host getest. Van de 36 opdrachten in het manifest van de geïnstalleerde RobotCode 2.9.0 bood geen opdracht dit gecombineerde herstel. Voor deze hercontrole zijn het pakketlog en manifest gelezen zonder een tweede host te starten.

**Terminal.** Op de [geïsoleerde fixture](robotcode-overlap.md#herhaalbare-cli-proef-op-vertrouwde-invoer) gaf de basis-CLI opnieuw exit 2 voor `analyze`. Met de optionele analyzer gaf `analyze code --collect-unused tests resources` zeven bestanden, vier fouten, vier waarschuwingen en twee informatieberichten (exit 7). De waarschuwingen betroffen drie keyworddefinities en één variabele. Robocop 9.6.1 uit de lint-extra gaf 23 meldingen (exit 1), waaronder DUP04 en DUP05 bij dubbele imports. Bij idle.robot verschenen alleen DOC03, SPC03 en DOC02.

**Buffers.** De onderstaande proef is herhaald met RobotCode 2.9.0. De eerste drie CLI-processen kostten 2219, 833 en 796 ms. De CLI bleef het ontbrekende keyword melden tot de gewijzigde resource was opgeslagen. Ook de bestaande CodeAnalyzer hield na alleen `apply_full_change` de oude melding vast. Na het wijzigingsevent en de wachttijd verdween die. De optie `analyze code --read-from-stdin` werd opnieuw geweigerd (exit 2).

De grens uit [ADR 008](../decisions/ADR-008-diagnose-invoer.md) blijft passend. Laat de editor publieke meldingen met de buffers doorgeven en de terminal waar nodig expliciete diagnose-invoer gebruiken. Laat Python de actuele invoer toetsen en de importwijziging berekenen. Geen van de onderzochte alternatieven biedt veilige automatische diagnoseverzameling met alle gewijzigde buffers.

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
