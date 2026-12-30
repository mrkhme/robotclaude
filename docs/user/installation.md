# Testpakket op Windows
Gebruik VS Code Desktop en een eigen testmap. Open PowerShell in de projectmap na [setup](../developer/development-environment.md).

```powershell
$env:PACKAGED='1'
node scripts/host.cjs setup
$p="$PWD\.vscode-test\package"
$profiel=@("--user-data-dir=$p\data","--extensions-dir=$p\extensions")
code @profiel --install-extension "$PWD\dist\robotclaude.vsix" --force
code @profiel --new-window "$p\demo"
```

Kies via Ctrl+Shift+P **RobotClaude: Status**. Verwacht de geladen versie. Sluit het testvenster en gebruik voor verwijderen `code @profiel --uninstall-extension robotclaude.robotclaude`. Controleer met `code @profiel --list-extensions` dat de extensie weg is. Verwijder de sessievariabele met `Remove-Item Env:PACKAGED`.
