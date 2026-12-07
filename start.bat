@echo off
title SmartSpend AI Launcher
echo ========================================================
echo   Starting SmartSpend AI Expense Tracker
echo ========================================================
echo.

echo 1. Starting Backend API Server (Port 5000)...
start "SmartSpend Server (Port 5000)" cmd /k "cd /d "%~dp0server" && npm run dev"

timeout /t 2 /nobreak >nul

echo 2. Starting Frontend Client (Port 5173)...
start "SmartSpend Client (Port 5173)" cmd /k "cd /d "%~dp0client" && npm run dev"

timeout /t 3 /nobreak >nul

echo 3. Opening Application in Browser...
start http://localhost:5173

echo.
echo ========================================================
echo   Application is now running!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:5000
echo ========================================================
echo.
pause
