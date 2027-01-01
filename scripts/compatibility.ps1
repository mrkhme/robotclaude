param(
    [Parameter(Mandatory)][string]$Code,
    [Parameter(Mandatory)][version]$Editor,
    [Parameter(Mandatory)][ValidateSet('2.7.0','2.8.0','2.9.0')][string]$RobotCode
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$env:RC_TEST_CODE = (Resolve-Path -LiteralPath $Code).Path
$env:RC_TEST_EDITOR = $Editor.ToString()
$env:RC_TEST_VERSION = $RobotCode
$env:RC_PROFILE = (New-Item -ItemType Directory ".vscode-test/compat-$([IO.Path]::GetRandomFileName())").FullName
$env:RC_TEST_EXTENSION = (New-Item -ItemType Directory "$env:RC_PROFILE/client").FullName
$manifest = Get-Content -Raw vscode/package.json | ConvertFrom-Json
$manifest.engines.vscode = '^1.131.0'
$manifest | ConvertTo-Json -Depth 80 | Set-Content "$env:RC_TEST_EXTENSION/package.json"
Copy-Item -Recurse vscode/dist "$env:RC_TEST_EXTENSION/dist"
node scripts/host.cjs setup
# Force a complete first scan when setup mixed CLI installs and local copies.
$index = "$env:RC_PROFILE/extensions/extensions.json"
if (Test-Path -LiteralPath $index) {
    Move-Item -LiteralPath $index -Destination "$env:RC_PROFILE/setup-index.json"
}
# Reuse the build from npm run runtime without rebuilding shared artifacts.
node -e "require('./dist/installer.cjs').managedPython(require('node:path').join(process.env.RC_PROFILE, 'data/User/globalStorage/robotclaude.robotclaude'), require('./dist/runtime.json'), require('node:path').resolve('dist/runtime'))"
npm run test:integration -- --grep 'Desktop|Quick Fix|Completion'
