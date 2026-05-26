@echo off
echo Starting AgriIntel AI Service using Anaconda...
cd /d "%~dp0"
call C:\Users\HP\anaconda3\Scripts\activate.bat
pip install fastapi==0.110.0 uvicorn[standard]==0.29.0 python-multipart==0.0.9 pillow==10.2.0 pydantic==2.6.4 --quiet
echo.
echo ==========================================
echo  AgriIntel AI Service Starting...
echo  URL: http://localhost:8000
echo ==========================================
echo.
C:\Users\HP\anaconda3\python.exe -m uvicorn app:app --reload --port 8000
pause
