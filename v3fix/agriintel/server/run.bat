@echo off
echo Starting AgriIntel Backend Server...
cd /d "%~dp0"
if not exist node_modules (
    echo Installing dependencies...
    npm install
)
echo.
echo ==========================================
echo  AgriIntel Backend Starting...
echo  URL: http://localhost:5000
echo ==========================================
echo.
npm run dev
pause
