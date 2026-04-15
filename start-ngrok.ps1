$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$ngrokPath = "C:\Users\dlrhd\AppData\Local\Microsoft\WinGet\Packages\Ngrok.Ngrok_Microsoft.Winget.Source_8wekyb3d8bbwe\ngrok.exe"

if (-not (Test-Path $ngrokPath)) {
  Write-Error "ngrok executable not found at $ngrokPath"
  exit 1
}

Set-Location $projectRoot

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$projectRoot'; cmd /c npm start"
Start-Sleep -Seconds 2

& $ngrokPath http 3000
