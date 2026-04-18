@echo off
REM CodeBuddy - Install Common Python Packages (Windows)
REM This script installs popular Python packages needed for code execution

echo.
echo 🔧 Installing common Python packages for CodeBuddy...
echo.

REM Check if pip is available
pip --version >nul 2>&1
if errorlevel 1 (
    echo ❌ pip not found. Please install Python first.
    echo Visit: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo 📦 Found pip. Starting installation...
echo.

REM List of packages to install
setlocal enabledelayedexpansion
set packages=speech-recognition numpy pandas requests matplotlib beautifulsoup4 selenium pytest flask django scipy pillow scikit-learn pygame

for %%p in (%packages%) do (
    echo 📥 Installing %%p...
    pip install %%p --quiet
    if errorlevel 1 (
        echo ⚠️ Warning: Failed to install %%p (may not be available)
    )
)

echo.
echo ✅ Installation complete!
echo.
echo Now you can use these packages in your CodeBuddy code editor:
echo   - import numpy
echo   - import pandas  
echo   - import requests
echo   - import speech_recognition
echo   - etc.
echo.
echo Press any key to close this window...
pause >nul
