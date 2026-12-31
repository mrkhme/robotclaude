$ErrorActionPreference='Stop'
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path dist/robotclaude.vsix))
try {
$files=$zip.Entries.FullName
$files
$reader = [IO.StreamReader]::new($zip.GetEntry('extension/package.json').Open())
try {
    $manifest = $reader.ReadToEnd() | ConvertFrom-Json
} finally {
    $reader.Dispose()
}
if ($manifest.engines.vscode -ne '^1.149.0') {
    throw 'De VSIX moet VS Code vanaf 1.149.0 ondersteunen.'
}
if(Compare-Object $files @('[Content_Types].xml','extension.vsixmanifest','extension/package.json','extension/readme.md','extension/dist/extension.js','extension/dist/diagram.js','extension/dist/mermaid.min.js','extension/dist/mermaid-LICENSE.txt')){throw 'Onverwachte VSIX-inhoud'}
} finally {$zip.Dispose()}
