@echo off
setlocal
title FirstFolio Dev Server (Hot Reload)
cd /d "%~dp0"

echo ========================================================
echo   FirstFolio - Starting Development Server (Hot Reload)
echo   Project: %~dp0
echo ========================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
)

echo Starting Next.js dev server on http://localhost:3000 ...
echo Press Ctrl+C to stop.
echo.

netstat -ano | findstr ":3000 " | findstr "LISTENING" >nul 2>nul
if not errorlevel 1 (
    echo [INFO] Port 3000 is already running. Opening http://localhost:3000 ...
    start "" "http://localhost:3000"
    echo Close the existing server window first if you want to start dev mode.
    pause
    exit /b 0
)

start "" /b powershell -NoProfile -Command "Start-Sleep -Seconds 3; Start-Process 'http://localhost:3000'"
call npm run dev

pause
