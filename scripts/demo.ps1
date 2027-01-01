#requires -Version 7.3
param([ValidatePattern('^[0-9a-f]{7,40}$')][string] $Commit = (git rev-parse --short HEAD))

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
$base = Join-Path $env:USERPROFILE "RobotClaude-Test/$version-$Commit"
if (Test-Path -LiteralPath $base) { throw "Profiel bestaat al. Behoud $base." }
$wheel = "robotframework_robotclaude-$version-py3-none-any.whl"
$vsix = "RobotClaude-$version.vsix"
$zip = "runtime-$version.zip"
$framework = 'robotframework-7.5.1-py3-none-any.whl'
$python = Join-Path $base 'python/python.exe'
$archive = '.tools/python-3.13.17.nupkg'
if ((Get-FileHash $archive).Hash -ne 'dce409744b088f94c6e37ba41f8100c384c27e029e843237364c602d30d475e5') {
    throw 'Ongeldige Python 3.13.17. Herstel de ontwikkelomgeving.'
}
$lock = Get-Content requirements.lock | Where-Object { $_ -match '^robotframework==7\.5\.1 ' }
if (-not $lock) { throw 'Robot Framework 7.5.1 ontbreekt in requirements.lock.' }
if (-not (Test-Path ".tools/$framework")) {
    $lock | .venv/Scripts/python.exe -I -m pip --isolated --disable-pip-version-check download --dest .tools --require-hashes --no-deps --only-binary=:all: -r -
}
if ($lock -ne "robotframework==7.5.1 --hash=sha256:$((Get-FileHash ".tools/$framework").Hash)") {
    throw 'Ongeldige Robot Framework-wheel.'
}
$manifest = Get-Content dist/runtime.json -Raw | ConvertFrom-Json
if ($manifest.version -ne $version -or $manifest.files.$wheel -ne (Get-FileHash "dist/$wheel").Hash) {
    throw 'Bouw wheel, runtime en VSIX samen met npm run package.'
}

# Geen -Force. Maak ook na een onderbreking nooit een bestaande combinatie stuk.
New-Item -ItemType Directory -Path $base | Out-Null
Copy-Item examples/routes -Destination "$base/routes" -Recurse
Copy-Item dist/robotclaude.vsix "$base/$vsix"
Copy-Item "dist/$wheel", ".tools/$framework", dist/runtime.json -Destination $base
Copy-Item dist/runtime -Destination $base -Recurse
[IO.Compression.ZipFile]::CreateFromDirectory("$base/runtime", "$base/$zip")
$storage = "$base/data/User/globalStorage/robotclaude.robotclaude"
node -e "require('./dist/installer.cjs').managedPython(process.argv[1],require('./dist/runtime.json'),process.argv[2])" $storage "$base/runtime"

# Een eigen interpreter voor RobotCode, de dry-run en de CLI.
New-Item -ItemType Directory -Path "$base/python" | Out-Null
tar.exe -xf $archive -C "$base/python" --strip-components=1 tools
& $python -I -m pip --isolated --disable-pip-version-check --no-cache-dir install --no-index --no-deps "$base/$framework" "$base/$wheel"
$previous = $env:RC_PROFILE
try {
    $env:RC_PROFILE = $base
    node scripts/host.cjs setup
} finally {
    $env:RC_PROFILE = $previous
}
Copy-Item examples/workshop -Destination "$base/demo/workshop" -Recurse
$settings = "$base/data/User/settings.json"
$config = Get-Content $settings -Raw | ConvertFrom-Json
$config.'python.defaultInterpreterPath' = $python
$config.'robotcode.python' = $python
$config | Add-Member -NotePropertyName 'terminal.integrated.env.windows' -NotePropertyValue @{
    PATH = (Join-Path $base 'python\Scripts') + ';${env:PATH}'
    PYTHONNOUSERSITE = '1'
}
$config | Add-Member -NotePropertyName 'terminal.integrated.cwd' -NotePropertyValue (Join-Path $base 'demo')
$config | ConvertTo-Json | Set-Content $settings -Encoding utf8NoBOM
$profileArgs = @("--user-data-dir=$base/data", "--extensions-dir=$base/extensions")
code.cmd @profileArgs --install-extension "$base/$vsix" --do-not-include-pack-dependencies
$installed = code.cmd @profileArgs --list-extensions --show-versions
foreach ($id in @("robotclaude.robotclaude@$version", 'd-biehl.robotcode@2.9.0')) {
    if ($installed -notcontains $id) { throw "Ontbreekt in testprofiel: $id" }
}
$bundle = "$base/extensions/robotclaude.robotclaude-$version/dist/extension.js"
if ((Get-FileHash $bundle).Hash -ne (Get-FileHash vscode/dist/extension.js).Hash) {
    throw 'De geïnstalleerde bundel wijkt af. Controleer de pakketbouw.'
}
@'
@echo off
setlocal
set "PYTHONHOME="
set "PYTHONPATH="
set "PYTHONNOUSERSITE=1"
"%~dp0python\Scripts\robotclaude.exe" check imports "%~dp0demo" %*
exit /b %errorlevel%
'@ | Set-Content "$base/CLI.cmd" -Encoding ascii
& "$base/CLI.cmd" --format json
& $python -I -m robot --dryrun --output NONE --report NONE --log NONE "$base/demo/tests" "$base/demo/workshop/tests"
$packages = Get-FileHash "$base/$vsix", "$base/$wheel", "$base/$zip", "$base/runtime.json", "$base/$framework"
$packages | ForEach-Object { "$($_.Hash)  $([IO.Path]::GetFileName($_.Path))" } |
    Set-Content "$base/SHA256SUMS.txt" -Encoding ascii
git rev-parse --verify "$Commit^{commit}" | Set-Content "$base/source.txt" -Encoding ascii
@'
@echo off
setlocal
set "PYTHONHOME="
set "PYTHONPATH="
set "PYTHONNOUSERSITE=1"
code.cmd --user-data-dir="%~dp0data" --extensions-dir="%~dp0extensions" --disable-updates --disable-telemetry --disable-extension=GitHub.copilot-chat --new-window "%~dp0demo" "%~dp0demo\tests\demo.robot"
'@ | Set-Content "$base/Start.cmd" -Encoding ascii
Get-Content "$base/SHA256SUMS.txt"
Write-Output "$base\Start.cmd"
