@echo off
REM Build Python Docker image for CodeDude

echo Building Python image with all libraries...
cd /d "d:\Code dude"

docker build -f Dockerfile.python-executor -t python-codedude:latest .

if %ERRORLEVEL% EQU 0 (
  echo.
  echo ✅ Docker image built successfully!
  echo.
  echo Next steps:
  echo 1. Your backend is already configured to use this Docker image
  echo 2. Run your Python code in the Code Editor
  echo 3. It will execute with ALL libraries available (speech-recognition, numpy, pandas, etc)
) else (
  echo.
  echo ❌ Docker build failed. Make sure Docker Desktop is running!
  echo.
  echo Windows: Open Docker Desktop from Start menu
  echo Then run this script again
)

pause
