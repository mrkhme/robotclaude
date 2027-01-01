#requires -Version 7.3
# Na npm run wheel en npm run runtime. Geen netwerk, ontwikkelimports of editor.
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$root = Split-Path $PSScriptRoot
$version = (Get-Content "$root/package.json" -Raw | ConvertFrom-Json).version
$archive = "$root/.tools/python-3.13.17.nupkg"
$framework = "$root/dist/runtime/robotframework-7.5.1-py3-none-any.whl"
$wheel = "$root/dist/robotframework_robotclaude-$version-py3-none-any.whl"
if ((Get-FileHash $archive).Hash -ne 'dce409744b088f94c6e37ba41f8100c384c27e029e843237364c602d30d475e5') {
    throw 'Herstel de lokale Python 3.13.17 met npm run setup.'
}
if ((Get-Content "$root/requirements.lock") -notcontains "robotframework==7.5.1 --hash=sha256:$((Get-FileHash $framework).Hash)") {
    throw 'Ongeldig Robot Framework-wheel.'
}

$temp = [IO.Directory]::CreateTempSubdirectory('RobotClaude-venv-')
try {
    $project = Join-Path $temp.FullName 'Robot project'
    New-Item -ItemType Directory -Path $project, "$temp/python" | Out-Null
    tar.exe -xf $archive -C "$temp/python" --strip-components=1 tools
    & "$temp/python/python.exe" -I -m venv "$project/.venv"
    & "$project/.venv/Scripts/python.exe" -I -m pip --isolated --disable-pip-version-check --no-cache-dir install --no-index $framework $wheel

    # Start een nieuwe shell. Alleen dit proces activeert de projectomgeving.
    & "$PSHOME/pwsh.exe" -NoProfile -NonInteractive -Command {
        param($project, $version)
        $ErrorActionPreference = 'Stop'
        $PSNativeCommandUseErrorActionPreference = $true
        Set-Location -LiteralPath $project
        $env:PATH = "$env:SystemRoot\System32"
        Remove-Item Env:PYTHONPATH, Env:PYTHONHOME, Env:VIRTUAL_ENV, Env:NODE_PATH -ErrorAction SilentlyContinue
        & .\.venv\Scripts\Activate.ps1
        $command = (Get-Command robotclaude).Source
        if ($command -ne "$project\.venv\Scripts\robotclaude.exe" -or (robotclaude --version) -ne $version) {
            throw "Onverwachte opdracht of versie bij $command"
        }
        if (Get-Command node, code, robotcode -ErrorAction SilentlyContinue) { throw 'Onverwachte ontwikkelomgeving.' }
        Write-Output "RobotClaude $version via $command"

        function Set-FixtureDiagnostics([array]$Rows) {
            $status = robotclaude status | ConvertFrom-Json
            if (!$status.stamp -or $status.errors.Count) { throw 'Status onvolledig.' }
            @{ stamp = $status.stamp; files = @{ 'suite.robot' = $Rows } } |
                ConvertTo-Json -Depth 8 | Set-Content diagnostics.json
        }

        function Test-ImportProposal([string]$Expected, [string[]]$Options) {
            $before = (Get-FileHash suite.robot).Hash
            $preview = (robotclaude fix imports suite.robot @Options --dry-run | ConvertFrom-Json).files[0]
            if ($preview.applied -or !$preview.proposal.edit -or (Get-FileHash suite.robot).Hash -ne $before) {
                throw "Ongeldige dry-run bij $Options"
            }
            $applied = (robotclaude fix imports suite.robot @Options --apply | ConvertFrom-Json).files[0]
            if (!$applied.applied -or (Get-Content suite.robot -Raw) -cne $Expected -or
                ($preview.proposal | ConvertTo-Json -Depth 20) -cne ($applied.proposal | ConvertTo-Json -Depth 20)) {
                throw "Afwijkende toepassing bij $Options"
            }
            Write-Output "Dry-run en toepassing gelijk voor fix imports suite.robot $Options"
        }

        $header = "*** Settings ***`r`n"
        $idle = "Library    String`r`n"
        $body = "*** Test Cases ***`r`nExample`r`n    No Operation`r`n"
        $body | Set-Content suite.robot -NoNewline
        $stamp = (robotclaude status | ConvertFrom-Json).stamp
        ($header + $idle + $body) | Set-Content .venv/ignored.robot -NoNewline
        $check = robotclaude check imports . --format json | ConvertFrom-Json
        if (!$check.complete -or $check.findings.Count -or (robotclaude status | ConvertFrom-Json).stamp -ne $stamp) {
            throw 'De controle moet .venv overslaan.'
        }
        ($header + $idle + $body) | Set-Content suite.robot -NoNewline
        Test-ImportProposal ($header + $body) @('--unused')

        $gone = "Resource    gone.resource`r`n"
        $lib = "Library    Collections`r`n"
        $body = $body.Replace('No Operation', 'Append To List    list    value')
        $original = $header + $gone + $idle + $body
        $diagnostics = @('--diagnostics', 'diagnostics.json')
        foreach ($variant in 'missing', 'broken', 'all') {
            $original | Set-Content suite.robot -NoNewline
            Set-FixtureDiagnostics @(
                @{source='robotcode'; code='ResourceNotFound'; range=@(1,12,1,25)}
                @{source='robotcode'; code='KeywordNotFound'; range=@(5,4,5,18)}
            )
            switch ($variant) {
                missing { Test-ImportProposal ($header + $gone + $idle + $lib + $body) ($diagnostics + '--missing') }
                broken  { Test-ImportProposal ($header + $idle + $body) ($diagnostics + '--broken') }
                all     { Test-ImportProposal ($header + $lib + $body) $diagnostics }
            }
        }

        $login = "*** Keywords ***`nLogin`n    No Operation`n"
        $login | Set-Content admin.resource -NoNewline
        ($login + "Logout`n    No Operation`n") | Set-Content auth.resource -NoNewline
        $body = "*** Test Cases ***`r`nCase`r`n    Login`r`n    Logout`r`n"
        $body | Set-Content suite.robot -NoNewline
        Set-FixtureDiagnostics @(
            @{source='robotcode'; code='KeywordNotFound'; range=@(2,4,2,9)}
            @{source='robotcode'; code='KeywordNotFound'; range=@(3,4,3,10)}
        )
        $conflict = robotclaude fix imports suite.robot @diagnostics --choose Login=admin.resource --dry-run | ConvertFrom-Json
        $reason = $conflict.files[0].proposal.groups[1].reason
        if ($reason -notlike '*Login*' -or $reason -notlike '*admin.resource*' -or $reason -notlike '*auth.resource*' -or
            (Get-Content suite.robot -Raw) -cne $body) { throw 'Bronconflict ontbreekt of tekst gewijzigd.' }
        Test-ImportProposal ($header + "Resource    auth.resource`r`n`r`n" + $body) ($diagnostics + @('--choose', 'Login=auth.resource'))
    } -Args $project, $version
} finally {
    if ($temp.Parent.FullName -eq [IO.Path]::TrimEndingDirectorySeparator([IO.Path]::GetTempPath()) -and
        $temp.Name.StartsWith('RobotClaude-venv-')) {
        Remove-Item -LiteralPath $temp.FullName -Recurse -Force
    }
}
