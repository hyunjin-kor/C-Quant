<#
Starts the packaged app and fails unless its main screen opens, stays open and leaves no
warning or error in the log of the app. A source that cannot be reached is not a fault of
the package, nor is a first screen that comes late on a busy computer.

  -Mode dir        release\win-unpacked\C-Quant.exe
  -Mode portable   release\C-Quant-<version>-portable.exe
  -Mode all        both, one after the other

Each start has a temporary profile of its own. A C-Quant that is installed on the
computer may keep running; this script does not touch it.
#>
param(
    [ValidateSet("dir", "portable", "all")]
    [string]$Mode = "all",
    # The portable file unpacks itself before it starts.
    [int]$StartupTimeoutSec = 120,
    # The app reports a late first screen after 10 seconds, and one that does not come after 60.
    [int]$WatchSec = 20,
    [int]$WatchLateSec = 60
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$repoRoot = Split-Path -Parent $PSScriptRoot
$version = (Get-Content -Raw (Join-Path $repoRoot "package.json") | ConvertFrom-Json).version
$env:CQUANT_DISABLE_UPDATER = "1"

# Only the processes of one start have its profile folder in their command line.
function Get-AppProcessId([string]$ProfileName) {
    Get-CimInstance Win32_Process -Filter "Name = 'C-Quant.exe'" |
        Where-Object { $_.CommandLine -and $_.CommandLine.Contains($ProfileName) } |
        ForEach-Object { $_.ProcessId }
}

function Get-WindowTitle([string]$ProfileName) {
    Get-AppProcessId $ProfileName |
        ForEach-Object { Get-Process -Id $_ -ErrorAction SilentlyContinue } |
        ForEach-Object { $_.MainWindowTitle } |
        Where-Object { $_ } |
        Select-Object -First 1
}

function Test-App([string]$RelativePath) {
    $executable = Join-Path $repoRoot $RelativePath
    if (-not (Test-Path -LiteralPath $executable)) { throw "$RelativePath does not exist. Package the app first." }

    $profileName = "c-quant-smoke-" + [guid]::NewGuid()
    $userData = Join-Path ([IO.Path]::GetTempPath()) $profileName
    Write-Host "Starting $RelativePath"
    $started = Start-Process -FilePath $executable -ArgumentList "--user-data-dir=`"$userData`"" -PassThru

    try {
        $deadline = (Get-Date).AddSeconds($StartupTimeoutSec)
        while (-not (Get-WindowTitle $profileName)) {
            if ($started.HasExited) { throw "$RelativePath ended before it opened a window." }
            if ((Get-Date) -gt $deadline) { throw "$RelativePath opened no window within $StartupTimeoutSec seconds." }
            Start-Sleep -Milliseconds 500
        }

        Start-Sleep -Seconds $WatchSec
        $log = Join-Path $userData "logs\cquant.log"
        $lateLine = "The first screen is late"
        if (Select-String -LiteralPath $log -Pattern $lateLine -Quiet) { Start-Sleep -Seconds $WatchLateSec }
        $title = Get-WindowTitle $profileName
        if ($title -cne "C-Quant") { throw "$RelativePath shows the window '$title' instead of the main screen." }
        $problems = @(Select-String -LiteralPath $log -Pattern "\[(warn|error)\] (?!Sources failed|$lateLine)")
        if ($problems.Count -gt 0) { throw "$RelativePath reported a problem: $($problems.Line -join "`n")" }
        Write-Host "Passed: the main screen opened and stayed open."
    }
    finally {
        # Windows lists a stopped process, and locks its files, for some seconds more.
        while ($ids = Get-AppProcessId $profileName) {
            Stop-Process -Id $ids -Force -ErrorAction SilentlyContinue
            Start-Sleep -Milliseconds 500
        }
        # The portable file ends by itself after it has deleted what it unpacked.
        $started | Wait-Process -Timeout 60 -ErrorAction SilentlyContinue
        Remove-Item -LiteralPath $userData -Recurse -Force -ErrorAction SilentlyContinue
    }
}

if ($Mode -ne "portable") { Test-App "release\win-unpacked\C-Quant.exe" }
if ($Mode -ne "dir") { Test-App "release\C-Quant-$version-portable.exe" }
