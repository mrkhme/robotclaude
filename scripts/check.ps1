$ErrorActionPreference='Stop'
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path dist/robotclaude.vsix))
try {
$files=$zip.Entries.FullName
$files
if(Compare-Object $files @('[Content_Types].xml','extension.vsixmanifest','extension/package.json','extension/readme.md','extension/dist/extension.js','extension/dist/diagram.js','extension/dist/mermaid.min.js','extension/dist/mermaid-LICENSE.txt')){throw 'Onverwachte VSIX-inhoud'}
} finally {$zip.Dispose()}
