$ErrorActionPreference = "Stop"

$adb = Join-Path $env:LOCALAPPDATA "Android\Sdk\platform-tools\adb.exe"
if (-not (Test-Path $adb)) {
  throw "adb not found at $adb. Install Android SDK platform-tools first."
}

& $adb start-server | Out-Null

$deviceLines = & $adb devices | Select-Object -Skip 1
$physical = @()

foreach ($line in $deviceLines) {
  if (-not $line) { continue }
  $trimmed = $line.Trim()
  if (-not $trimmed) { continue }

  $parts = $trimmed -split "\s+"
  if ($parts.Length -lt 2) { continue }

  $serial = $parts[0]
  $state = $parts[1]

  if ($state -eq "device" -and -not $serial.StartsWith("emulator-")) {
    $physical += $serial
  }
}

if ($physical.Count -eq 0) {
  throw "No physical Android device detected. Connect phone via USB, enable USB debugging, and accept RSA prompt."
}

$serialToUse = $physical[0]
$env:ANDROID_SERIAL = $serialToUse
$env:Path = "$(Join-Path $env:LOCALAPPDATA "Android\Sdk\platform-tools");$env:Path"

Write-Host "Using Android device: $serialToUse"
Write-Host "Preparing native Android project..."
$env:CI = "1"
npx expo prebuild --platform android
if ($LASTEXITCODE -ne 0) {
  throw "Expo prebuild failed."
}

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$androidDir = Join-Path $repoRoot "android"
$gradle = Join-Path $androidDir "gradlew.bat"

if (-not (Test-Path $gradle)) {
  throw "Android gradle wrapper not found at $gradle"
}

Write-Host "Stopping stale Gradle daemons..."
Push-Location $androidDir
& $gradle --stop | Out-Null
Pop-Location

$projectGradleDir = Join-Path $androidDir ".gradle"
if (Test-Path $projectGradleDir) {
  Write-Host "Clearing local Gradle cache locks..."
  Get-ChildItem -Path $projectGradleDir -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -like "*.lock" } |
    ForEach-Object {
      Remove-Item $_.FullName -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "Installing debug build on phone..."
Push-Location $androidDir
& $gradle installDebug
Pop-Location
if ($LASTEXITCODE -ne 0) {
  throw "Gradle installDebug failed."
}

Write-Host "Configuring reverse proxy for Metro (tcp:8081)..."
& $adb -s $serialToUse reverse tcp:8081 tcp:8081 | Out-Null

Write-Host "Launching app on device..."
& $adb -s $serialToUse shell am start -n com.bloodlink.donor/.MainActivity
if ($LASTEXITCODE -ne 0) {
  throw "App launch failed on device."
}

Write-Host "Done. Keep Metro running with: npm start"
