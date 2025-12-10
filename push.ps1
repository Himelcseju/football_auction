Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Pushing to GitHub Repository" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if git is installed
try {
    $gitVersion = git --version
    Write-Host "[✓] Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "[✗] ERROR: Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "[1/6] Initializing git repository..." -ForegroundColor Yellow
git init

Write-Host "[2/6] Adding all files..." -ForegroundColor Yellow
git add .

Write-Host "[3/6] Creating commit..." -ForegroundColor Yellow
git commit -m "Initial commit: Football Player Live Auction System with real-time bidding, admin panel, team login, and live auction banner"

Write-Host "[4/6] Adding remote repository..." -ForegroundColor Yellow
git remote remove origin 2>$null
git remote add origin https://github.com/Himelcseju/football_auction.git

Write-Host "[5/6] Setting branch to main..." -ForegroundColor Yellow
git branch -M main

Write-Host "[6/6] Pushing to GitHub..." -ForegroundColor Yellow
Write-Host ""
Write-Host "NOTE: You will be prompted for GitHub credentials." -ForegroundColor Cyan
Write-Host "Use your GitHub username and a Personal Access Token." -ForegroundColor Cyan
Write-Host ""

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "SUCCESS! Code pushed to GitHub" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "Repository: https://github.com/Himelcseju/football_auction" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "ERROR: Push failed" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "Please check:" -ForegroundColor Yellow
    Write-Host "1. Git is installed correctly"
    Write-Host "2. You have access to the repository"
    Write-Host "3. You're using correct GitHub credentials"
}

Write-Host ""
Read-Host "Press Enter to exit"

