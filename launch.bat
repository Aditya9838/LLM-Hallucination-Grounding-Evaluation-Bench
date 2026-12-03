@echo off
title LLM Hallucination & Grounding Evaluation Bench - Launcher
color 0A

echo.
echo  =========================================================
echo   LLM Hallucination ^& Grounding Evaluation Bench
echo   CSE472 Project Launcher
echo  =========================================================
echo.

:: Set project root
cd /d "%~dp0"

echo  [1/3] Starting FastAPI backend...
start "HAL-Backend" cmd /k "cd /d "%~dp0" && set PYTHONPATH=backend && .\backend\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

echo  [2/3] Starting Vite frontend...
start "HAL-Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo  [3/3] Waiting for servers to start...
timeout /t 5 /nobreak >nul

echo.
echo  Opening app in browser...
start "" "http://localhost:5173"

echo.
echo  =========================================================
echo   App is running at: http://localhost:5173
echo   Backend API at:    http://127.0.0.1:8000
echo  =========================================================
echo.
echo  Close the two server windows (HAL-Backend, HAL-Frontend)
echo  to shut down the application.
echo.
pause
