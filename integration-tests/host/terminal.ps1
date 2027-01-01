# Run inside the new integrated PowerShell terminal created by demo.cjs.
param([Parameter(Mandatory)][string]$Version, [Parameter(Mandatory)][string]$Demo)
$ErrorActionPreference = 'Stop'
if ($PWD.Path -ne $Demo) { throw 'Verkeerde startmap' }
$expected = Join-Path (Split-Path $PWD.Path) 'python/Scripts/robotclaude.exe'
if ((Get-Command robotclaude).Source -ne $expected) { throw 'Verkeerde CLI' }
$plain = robotclaude
if ($LASTEXITCODE -ne 0 -or -not $plain) { throw 'Geen hulp' }
$help = robotclaude --help
if ($LASTEXITCODE -ne 0 -or (Compare-Object $plain $help -SyncWindow 0)) { throw 'Afwijkende hulp' }
$actual = robotclaude --version
if ($LASTEXITCODE -ne 0 -or $actual -ne $Version) { throw 'Verkeerde versie' }
$report = robotclaude check imports .
if ($LASTEXITCODE -ne 0 -or $report -ne 'Geen importmeldingen gevonden.') { throw 'Controle mislukt' }
