Write-Host "VIT Shuttle Tracker Setup" -ForegroundColor Cyan
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
Write-Host "Done! Edit .env with Firebase credentials, then run: npm run dev" -ForegroundColor Green
