@echo off
setlocal EnableExtensions
title CSE472 - LLM Hallucination and Grounding Evaluation Bench
color 0B

set "PROJECT_DIR=C:\projects\LLM Hallucination & Grounding Evaluation Bench"
set "BACKEND_DIR=%PROJECT_DIR%\backend"
set "FRONTEND_DIR=%PROJECT_DIR%\frontend"
set "VENV_PYTHON=%BACKEND_DIR%\.venv\Scripts\python.exe"

echo.
echo  ============================================================
echo   CSE472 - LLM Hallucination ^& Grounding Evaluation Bench
echo   One-click project launcher
echo  ============================================================
echo.

if not exist "%PROJECT_DIR%\README.md" (
    echo [ERROR] Project folder not found:
    echo "%PROJECT_DIR%"
    echo.
    echo Edit PROJECT_DIR near the top of this launcher if your folder
    echo is saved somewhere else.
    pause
    exit /b 1
)

if not exist "%FRONTEND_DIR%\package.json" (
    echo [ERROR] frontend\package.json was not found.
    echo Please check that the project folder is complete.
    pause
    exit /b 1
)

if not exist "%VENV_PYTHON%" (
    echo [ERROR] Backend virtual environment was not found:
    echo "%VENV_PYTHON%"
    echo.
    echo Create it and install requirements, or update VENV_PYTHON
    echo in this launcher to point to your Python executable.
    pause
    exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or is not on PATH.
    pause
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] npm is not installed or is not on PATH.
    pause
    exit /b 1
)

echo [1/4] Checking Ollama (optional local LLM)...
where ollama >nul 2>nul
if not errorlevel 1 (
    curl --silent --fail http://127.0.0.1:11434/api/tags >nul 2>nul
    if errorlevel 1 (
        echo       Ollama is installed but not responding. Starting it...
        start "HAL-Ollama" cmd /k "ollama serve"
        timeout /t 3 /nobreak >nul
    ) else (
        echo       Ollama is already running.
    )
) else (
    echo       Ollama command not found. App can use its simulation mode if supported.
)

echo.
echo [2/4] Starting FastAPI backend on port 8000...
start "HAL-Backend" cmd /k "cd /d ""%PROJECT_DIR%"" && set ""PYTHONPATH=%BACKEND_DIR%"" && ""%VENV_PYTHON%"" -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

echo.
echo [3/4] Starting Vite frontend on port 5173...
start "HAL-Frontend" cmd /k "cd /d ""%FRONTEND_DIR%"" && npm run dev"

echo.
echo [4/4] Waiting for the frontend to initialize...
timeout /t 7 /nobreak >nul

echo Opening the project in your default browser...
start "" "http://localhost:5173"

echo.
echo  ============================================================
echo   Launcher commands have been started.
echo   Frontend: http://localhost:5173
echo   Backend:  http://127.0.0.1:8000
echo   API docs:  http://127.0.0.1:8000/docs
echo.
echo   Keep the HAL-Backend and HAL-Frontend windows open.
echo   Close those windows to stop the corresponding servers.
echo  ============================================================
echo.
pause
