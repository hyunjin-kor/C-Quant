<#
Stops the copies of C-Quant that run from the release folder of this repository, because
Windows does not let electron-builder replace a file in use. An installed C-Quant, or one
from another folder, keeps running.
#>
$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$release = Join-Path (Split-Path -Parent $PSScriptRoot) "release\"

function Get-ReleaseProcess {
    Get-CimInstance Win32_Process | Where-Object {
        $_.ExecutablePath -and $_.ExecutablePath.StartsWith($release, [StringComparison]::OrdinalIgnoreCase)
    }
}

$fromRelease = @(Get-ReleaseProcess)
if ($fromRelease.Count -eq 0) { exit 0 }

# The portable file runs the app from a temporary folder, as a child process. It deletes
# that folder and ends by itself when the app has stopped.
$ids = @($fromRelease | ForEach-Object { $_.ProcessId })
$app = @(
    Get-CimInstance Win32_Process -Filter "Name = 'C-Quant.exe'" |
        Where-Object { $ids -contains $_.ProcessId -or $ids -contains $_.ParentProcessId }
)
$app | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

$deadline = (Get-Date).AddSeconds(30)
while (@(Get-ReleaseProcess).Count -gt 0) {
    if ((Get-Date) -gt $deadline) { throw "C-Quant still runs from $release." }
    Start-Sleep -Milliseconds 500
}
Write-Host "Stopped the C-Quant that was running from $release"
