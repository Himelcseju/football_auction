@echo off
echo ========================================
echo Pushing to GitHub Repository
echo ========================================
echo.

REM Check if git is installed
where git >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Git is not installed or not in PATH
    echo Please install Git from: https://git-scm.com/download/win
    echo.
    pause
    exit /b 1
)

echo [1/6] Initializing git repository...
git init

echo [2/6] Adding all files...
git add .

echo [3/6] Creating commit...
git commit -m "Initial commit: Football Player Live Auction System with real-time bidding, admin panel, team login, and live auction banner"

echo [4/6] Adding remote repository...
git remote remove origin 2>nul
git remote add origin https://github.com/Himelcseju/football_auction.git

echo [5/6] Setting branch to main...
git branch -M main

echo [6/6] Pushing to GitHub...
echo.
echo NOTE: You will be prompted for GitHub credentials.
echo Use your GitHub username and a Personal Access Token.
echo.
git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo SUCCESS! Code pushed to GitHub
    echo ========================================
    echo Repository: https://github.com/Himelcseju/football_auction
) else (
    echo.
    echo ========================================
    echo ERROR: Push failed
    echo ========================================
    echo Please check:
    echo 1. Git is installed correctly
    echo 2. You have access to the repository
    echo 3. You're using correct GitHub credentials
)

echo.
pause

