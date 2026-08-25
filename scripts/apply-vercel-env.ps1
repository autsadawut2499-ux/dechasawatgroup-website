# Apply local .env.local values to Vercel project environment variables
# Requires VERCEL_TOKEN and VERCEL_PROJECT_ID to be set in the current shell.
# Optional: VERCEL_TEAM_ID
#
# Usage in PowerShell:
#   $env:VERCEL_TOKEN="vc_..."
#   $env:VERCEL_PROJECT_ID="prj_..."
#   .\scripts\apply-vercel-env.ps1

$ErrorActionPreference = "Stop"

$Token = $env:VERCEL_TOKEN
$ProjectId = $env:VERCEL_PROJECT_ID
$TeamId = $env:VERCEL_TEAM_ID

if (-not $Token) { throw "VERCEL_TOKEN is not set." }
if (-not $ProjectId) { throw "VERCEL_PROJECT_ID is not set." }

$EnvFile = Join-Path $PSScriptRoot ".." ".env.local"
if (-not (Test-Path $EnvFile)) { throw ".env.local not found at $EnvFile" }

$BaseUrl = "https://api.vercel.com/v10/projects/$ProjectId/env"
if ($TeamId) { $BaseUrl += "?teamId=$TeamId" }

$Headers = @{
  Authorization = "Bearer $Token"
  "Content-Type" = "application/json"
}

$Lines = Get-Content $EnvFile | Where-Object { $_ -match '^\s*[A-Za-z_][A-Za-z0-9_]*=' }

$Success = 0
$Failed = 0

foreach ($Line in $Lines) {
  if ($Line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$') {
    $Key = $Matches[1].Trim()
    $Value = $Matches[2].Trim()
    # Strip surrounding quotes if present
    if ($Value.Length -ge 2 -and (($Value.StartsWith('"') -and $Value.EndsWith('"')) -or ($Value.StartsWith("'") -and $Value.EndsWith("'")))) {
      $Value = $Value.Substring(1, $Value.Length - 2)
    }
    if (-not $Value) { continue }

    $Type = if ($Key -match '_(KEY|SECRET|TOKEN)$') { "secret" } else { "plain" }
    $Target = @("production")
    # NEXT_PUBLIC_* variables are usually also needed in preview
    if ($Key.StartsWith("NEXT_PUBLIC_")) { $Target = @("production", "preview") }

    $Body = @{
      key = $Key
      value = $Value
      type = $Type
      target = $Target
    } | ConvertTo-Json -Compress

    try {
      $null = Invoke-RestMethod -Uri $BaseUrl -Method Post -Headers $Headers -Body $Body
      Write-Host "  [OK] $Key ($Type)" -ForegroundColor Green
      $Success++
    } catch {
      Write-Host "  [FAIL] $Key : $($_.Exception.Message)" -ForegroundColor Red
      $Failed++
    }
  }
}

Write-Host "`nDone: $Success set, $Failed failed."
