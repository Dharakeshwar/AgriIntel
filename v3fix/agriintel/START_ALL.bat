@echo off
echo.
echo  ==========================================
echo   AgriIntel Cloud AI v2.0 - Starting...
echo  ==========================================
echo.

REM Start AI Service
start "AgriIntel - AI Service [port 8000]" cmd /k "cd /d %~dp0ai-service && (if exist venv\Scripts\activate.bat (call venv\Scripts\activate) else (echo Using Anaconda Python)) && (if exist venv\Scripts\uvicorn.exe (venv\Scripts\uvicorn app:app --reload --port 8000) else (python -m uvicorn app:app --reload --port 8000))"

timeout /t 3 /nobreak > nul

REM Start Backend (server/.env has all keys)
start "AgriIntel - Backend [port 5000]" cmd /k "cd /d %~dp0server && npm install && npm run dev"

timeout /t 4 /nobreak > nul

REM Start Frontend
start "AgriIntel - Frontend [port 5173]" cmd /k "cd /d %~dp0client && npm install && npm run dev"

timeout /t 6 /nobreak > nul

REM Open browser
start http://localhost:5173

echo.
echo  ✅ All services starting in separate windows
echo  ✅ Browser opening at http://localhost:5173
echo.
pause
