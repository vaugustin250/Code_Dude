@echo off
REM CodeBuddy - Windows Startup Script
REM This script helps set up and start the CodeBuddy project

color 0A
title CodeBuddy - AI Coding Assistant

echo.
echo ================================================
echo     CodeBuddy - AI Powered Coding Assistant
echo ================================================
echo.

:menu
echo.
echo Select an option:
echo.
echo 1. Install dependencies (first time setup)
echo 2. Start backend (development)
echo 3. Start frontend (development)
echo 4. Start both (backend in new window)
echo 5. View documentation
echo 6. Exit
echo.
set /p choice="Enter your choice (1-6): "

if "%choice%"=="1" goto install
if "%choice%"=="2" goto backend
if "%choice%"=="3" goto frontend
if "%choice%"=="4" goto both
if "%choice%"=="5" goto docs
if "%choice%"=="6" goto end
echo Invalid choice. Please try again.
goto menu

:install
echo.
echo Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo Failed to install backend. Check Node.js is installed.
    pause
    cd ..
    goto menu
)
echo Backend dependencies installed!
echo.
echo Installing frontend dependencies...
cd ../frontend
call npm install
if errorlevel 1 (
    echo Failed to install frontend.
    pause
    cd ..
    goto menu
)
echo Frontend dependencies installed!
echo.
echo Setup complete! Configure .env files before running.
echo - backend/.env
echo - frontend/.env
cd ..
pause
goto menu

:backend
echo.
echo Starting backend server...
echo Make sure backend/.env is configured!
echo.
cd backend
echo Starting on http://localhost:5000
call npm run dev
pause
cd ..
goto menu

:frontend
echo.
echo Starting frontend development server...
echo Make sure frontend/.env is configured!
echo.
cd frontend
echo Starting on http://localhost:5173
call npm run dev
pause
cd ..
goto menu

:both
echo.
echo Starting both servers...
echo Backend will open in new window
echo Make sure .env files are configured!
echo.
start "CodeBuddy Backend" cmd /k "cd backend && npm run dev"
timeout /t 2
cd frontend
echo Starting frontend on http://localhost:5173
call npm run dev
cd ..
pause
goto menu

:docs
echo.
echo Opening documentation...
echo.
echo Main docs: README.md
echo Quick start: QUICKSTART.md
echo API reference: API.md
echo Development: DEVELOPMENT.md
echo Deployment: DEPLOYMENT.md
echo.
pause
goto menu

:end
echo.
echo Goodbye! Happy coding!
echo.
timeout /t 2
exit
