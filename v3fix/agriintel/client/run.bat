@echo off
echo Starting AgriIntel Frontend...
cd /d "%~dp0"
if not exist node_modules (
    echo Installing dependencies...
    npm install
)
echo.
echo ==========================================
echo  AgriIntel Frontend Starting...
echo  URL: http://localhost:5173
echo ==========================================
echo.
npm run dev
pause
