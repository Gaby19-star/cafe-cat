@echo off
setlocal
cd /d "%~dp0"
title Coffee Cat - preparando

where node >nul 2>nul || (echo [X] Falta Node.js 18 o superior: https://nodejs.org & pause & exit /b 1)
set "PY=py"
where py >nul 2>nul || set "PY=python"
where %PY% >nul 2>nul || (echo [X] alta Python 3.10 o superior: https://www.python.org/downloads & pause & exit /b 1)

echo [1/3] API (FastAPI + SQLite)...
cd backend
if not exist venv\Scripts\python.exe %PY% -m venv venv || (echo [X] No se pudo crear el entorno virtual & pause & exit /b 1)
call venv\Scripts\python.exe -m pip install -q -r requirements.txt || (echo [X] Fallo pip install & pause & exit /b 1)
start "Coffee Cat API (8000)" cmd /k "venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000"
cd ..

echo [2/3] Panel admin...
cd admin
if not exist .env copy .env.example .env >nul
if not exist node_modules call npm install || (echo [X] Fallo npm install en admin & pause & exit /b 1)
start "Coffee Cat Admin (5174)" cmd /k "npm run dev"
cd ..

echo [3/3] App del cliente...
cd app
if not exist .env copy .env.example .env >nul
if not exist node_modules call npm install || (echo [X] Fallo npm install en app & pause & exit /b 1)
start "Coffee Cat App (5173)" cmd /k "npm run dev"
cd ..

timeout /t 6 >nul
start "" http://localhost:5173
start "" http://localhost:5174
echo.
echo Listo.  App: http://localhost:5173   Admin: http://localhost:5174   API: http://localhost:8000/docs
echo Admin:  admin@coffeecat.com / Admin1234!   (para cerrar todo, cierra las 3 ventanas negras)
pause
