@echo off
setlocal
title FirstFolio Database and Admin Setup
cd /d "%~dp0"

echo ========================================================
echo   FirstFolio - Database ^& Admin Bootstrap
echo ========================================================
echo.

if not exist ".env" (
    echo Creating .env from .env.example...
    copy ".env.example" ".env" >nul
    echo.
    echo [ACTION REQUIRED] Please open .env and set:
    echo   1. DATABASE_URL   (your PostgreSQL connection URI)
    echo   2. SESSION_SECRET (generate with: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))")
    echo.
    echo Save .env and run this script again.
    notepad ".env"
    pause
    exit /b 0
)

echo [1/4] Generating Prisma client...
call npx prisma generate
if errorlevel 1 goto :fail

echo [2/4] Pushing schema to PostgreSQL...
call npx prisma db push
if errorlevel 1 goto :fail

echo [3/4] Seeding packages, Launch Offer, demos, FAQs, and default CMS...
call npm run prisma:seed
if errorlevel 1 goto :fail

echo [4/4] Creating / updating your first SUPER_ADMIN account...
call npm run admin:create
if errorlevel 1 goto :fail

echo.
echo [DONE] Database and admin account are ready!
echo You can now run run.bat and sign in at http://localhost:3000/control-center/login
pause
exit /b 0

:fail
echo.
echo [ERROR] Setup step failed. Check your DATABASE_URL and PostgreSQL status in .env.
pause
exit /b 1
