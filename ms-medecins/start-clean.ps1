$ErrorActionPreference = 'Stop'

$port = 8081

# Stop any process currently listening on the API port.
$listenerLines = netstat -ano | Select-String ":$port"
foreach ($line in $listenerLines) {
    $parts = ($line.ToString() -replace '\s+', ' ').Trim().Split(' ')
    $procId = [int]$parts[-1]
    if ($procId -gt 0) {
        try {
            Stop-Process -Id $procId -Force -ErrorAction Stop
        } catch {
            # Ignore if process already exited.
        }
    }
}

# Stop stale ms-medecins Java processes if still present.
$stale = Get-CimInstance Win32_Process |
    Where-Object { $_.Name -eq 'java.exe' -and $_.CommandLine -match 'org\.example\.msmedecins\.MsMedecinsApplication' }
foreach ($proc in $stale) {
    try {
        Stop-Process -Id $proc.ProcessId -Force -ErrorAction Stop
    } catch {
        # Ignore if process already exited.
    }
}

Start-Sleep -Seconds 1
Write-Host "Starting ms-medecins on port $port..."

& .\mvnw.cmd spring-boot:run
