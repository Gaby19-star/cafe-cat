@echo off
setlocal
cd /d "%~dp0backend"
title Coffee Cat

set "PY="
py -3 -c "import sys" >nul 2>nul && set "PY=py -3"
if not defined PY ( python -c "import sys" >nul 2>nul && set "PY=python" )
if not defined PY (
  echo [X] No se encontro Python. Instalalo desde https://www.python.org/downloads
  echo     IMPORTANTE: marca la casilla "Add python.exe to PATH" en el instalador.
  pause & exit /b 1
)
%PY% -c "import sys; sys.exit(0 if (3,10) <= sys.version_info[:2] < (3,15) else 1)" >nul 2>nul
if errorlevel 1 (
  echo [X] Se necesita Python 3.10 o superior. Version encontrada:
  %PY% --version
  pause & exit /b 1
)

if not exist "venv\Scripts\python.exe" (
  echo Creando entorno virtual, un momento...
  %PY% -m venv venv
  if errorlevel 1 ( echo [X] No se pudo crear el entorno virtual & pause & exit /b 1 )
)
if not exist "venv\.instalado" (
  echo Instalando dependencias (solo la primera vez)...
  "venv\Scripts\python.exe" -m pip install --disable-pip-version-check -q -r requirements.txt
  if errorlevel 1 ( echo [X] Fallo la instalacion de dependencias. Revisa tu conexion a internet. & pause & exit /b 1 )
  echo ok> "venv\.instalado"
)

echo.
echo  Coffee Cat listo:
echo    App del cliente : http://localhost:8000
echo    Panel admin     : http://localhost:8000/admin/    (admin@coffeecat.com / Admin1234!)
echo    Documentacion   : http://localhost:8000/api/docs
echo  Para detener: cierra esta ventana o presiona Ctrl+C
echo.
start "" cmd /c "timeout /t 4 >nul & start http://localhost:8000"
"venv\Scripts\python.exe" -m uvicorn app.main:app --port 8000
echo.
echo [!] El servidor se detuvo. Si el puerto 8000 estaba ocupado, cierra el otro programa e intenta de nuevo.
pause
