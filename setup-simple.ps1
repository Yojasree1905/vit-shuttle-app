Write-Host "VIT Shuttle Tracker - Setup" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
    Write-Host "✓ Node.js found" -ForegroundColor Green
} else {
    Write-Host "✗ Node.js not found. Install from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check package.json
if (!(Test-Path "package.json")) {
    Write-Host "✗ package.json not found!" -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✗ Installation failed" -ForegroundColor Red
    exit 1
}

# Setup .env
Write-Host ""
Write-Host "Setting up environment file..." -ForegroundColor Yellow
if (!(Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "✓ Created .env file" -ForegroundColor Green
} else {
    Write-Host "⚠ .env already exists" -ForegroundColor Yellow
}

# Instructions
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Create Firebase project at https://console.firebase.google.com/" -ForegroundColor White
Write-Host "2. Enable Authentication (Email/Password)" -ForegroundColor White
Write-Host "3. Create Firestore Database" -ForegroundColor White
Write-Host "4. Edit .env file with your Firebase credentials" -ForegroundColor White
Write-Host "5. Run: npm run dev" -ForegroundColor White
Write-Host ""

$open = Read-Host "Open Firebase Console? (y/N)"
if ($open -eq "y") {
    Start-Process "https://console.firebase.google.com/"
}

$edit = Read-Host "Edit .env file? (y/N)"
if ($edit -eq "y") {
    notepad .env
}

$start = Read-Host "Start dev server? (y/N)"
if ($start -eq "y") {
    npm run dev
}
