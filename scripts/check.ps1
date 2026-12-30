$ErrorActionPreference='Stop'
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path dist/robotclaude.vsix))
try {
$files=$zip.Entries.FullName
$files
if(Compare-Object $files @('[Content_Types].xml','extension.vsixmanifest','extension/package.json','extension/readme.md','extension/dist/extension.js')){throw 'Onverwachte VSIX-inhoud'}
} finally {$zip.Dispose()}
