@echo off
setlocal
title FirstFolio Studio Server
cd /d "%~dp0"

echo ========================================================
echo   FirstFolio - Starting Production Server
echo   Project: %~dp0
echo ========================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js 20+ from https://nodejs.org/
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/3] Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
)

if not exist ".next\BUILD_ID" (
    echo [2/3] Building FirstFolio for production...
    call npm run build
    if errorlevel 1 (
        echo [ERROR] Build failed. Check the output above.
        pause
        exit /b 1
    )
) else (
    echo [OK] Production build found.
)

if not exist ".env" (
    echo [INFO] No .env file found yet. Site runs in preview mode without live database.
    echo        Copy .env.example to .env and configure DATABASE_URL when ready.
    echo.
)

echo [3/3] Starting server on http://localhost:3000 ...
echo       Press Ctrl+C to stop the server.
echo.

netstat -ano | findstr ":3000 " | findstr "LISTENING" >nul 2>nul
if not errorlevel 1 (
    echo [INFO] Port 3000 is already running. Opening http://localhost:3000 ...
    start "" "http://localhost:3000"
    echo Close the existing server window first if you want to restart it.
    pause
    exit /b 0
)

start "" /b powershell -NoProfile -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:3000'"
call npm run start

echo.
echo Server stopped.
pause
