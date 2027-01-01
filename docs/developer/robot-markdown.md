# Conversieproef

Draai in de projectroot na installatie van het actuele wheel in .venv de volgende proef.

```powershell
.venv/Scripts/python.exe -I -m unittest discover -s python/tests -p test_markdown.py -v
```

[De fixtures](../../python/tests/test_markdown.py) worden uitsluitend in tijdelijke mappen uitgevoerd. De test vergelijkt voor login.robot het uitvoeringsmodel via TestSuite.from_file_system en to_dict zonder bronpad en regelnummers. Elke variant krijgt een dry-run zonder rapporten. Verwacht één geslaagde test per variant. De productiecode voert geen suite uit.

| Proef | Dekking |
| --- | --- |
| bytes en edits | BOM, LF, CRLF, Unicode, tabs, ontbrekend regeleinde, beide hekken, tabel, afbeelding, Python, drie herhalingen |
| dry_run_and_model | Collections, relatief resourcepad, tags, documentatie, vervolgregels, standaard, alle opties aan en uit, geredigeerde kop, bestaande Markdown |
| options en render | Alle twaalf opties apart, project en editor, expliciet uit, ongeldige typen, verborgen secties, inhoudsopgave en escaping met MarkdownIt |
| installed_cli_and_editor | Geïnstalleerde CLI en Project.request, binaire stdout, stderr, exitcodes, mapgrens, opties en ongewijzigde bestanden |
| reject | Verkeerde marker, onbekende versie, ontbrekend einde, nesting, onveilig HTML-commentaar |

Volg ook [de editorproef](../user/robot-markdown.md) in het geïsoleerde profiel. MarkdownIt alleen bewijst de VS Code-preview niet.

## Formaat 1

Bij nieuwe opmaak bewaart `<!-- robotclaude:1 options … -->` twaalf bits in de volgorde van DEFAULTS en een bit voor een toegevoegd regeleinde. Genummerde begin- en eindmarkeringen begrenzen de blokken. De kern reconstrueert de oorspronkelijke presentatie uit de code en de vastgelegde opties. Alleen een exacte overeenkomst laat de omhulling vervallen.

Bestaande of geredigeerde Markdown krijgt per tekstdeel `# robotclaude:1 begin` en `# robotclaude:1 end` met hetzelfde volgnummer, in het begin ook een regeleindebit en de verwijderde inspringing per coderegel. Elke Markdown-regel begint met `# | `. Robot-code blijft vrij bewerkbaar. De kern vergelijkt bij terugcontrole zowel bytes als uitvoerbare regels.

Gebruik gesloten Robot- of RobotFramework-blokken op het hoogste niveau met backticks of tildes. Houd vervolgregels in hetzelfde blok. Vermijd pipe-syntax en geneste blokken. Herstel een ontbrekende eindmarkering vanuit Git na veiligstellen van eigen werk. Bij `-->` in verborgen Settings zet je hideSettings uit en controleer je opnieuw de diff.

## Pakketproef

Voer na de versiegebonden installatie uit in PowerShell vanuit de bronmap. De proef maakt een nieuwe kopie naast de demo, bewerkt alleen de kopie en vergelijkt na elke wisseling met de geïnstalleerde CLI. Controleer vier regels DEMO conversion en afsluitcode 0.

```powershell
$env:RC_PROFILE="$HOME\RobotClaude-Test\0.9.0-e9f7f9e"
node -e "const h=require('./scripts/host.cjs'),path=require('path'),fs=require('fs'),dir=fs.mkdtempSync(path.join(h.base,'conversion-'));fs.cpSync(h.workspace,dir,{recursive:true});require('@vscode/test-electron').runTests({vscodeExecutablePath:h.code,launchArgs:[...h.args,dir],extensionDevelopmentPath:path.resolve('integration-tests/runner'),extensionTestsPath:path.resolve('integration-tests/host/demoConversion.cjs')}).catch(()=>process.exitCode=1)"
Remove-Item Env:RC_PROFILE
```
