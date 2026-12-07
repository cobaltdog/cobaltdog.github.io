@echo off
title Trishit Dedhia - local preview
cd /d "%~dp0"
set PORT=8000

rem Find Python ("python" or the "py" launcher).
set PY=
python --version >nul 2>&1 && set PY=python
if not defined PY py --version >nul 2>&1 && set PY=py
if not defined PY (
  echo Python isn't installed. Get it from the Microsoft Store, then run this again.
  pause
  exit /b 1
)

echo Previewing the site at http://localhost:%PORT%/
echo Close this window to stop.
echo.

rem Open the browser a second after the server starts.
start "" cmd /c "timeout /t 1 >nul & start http://localhost:%PORT%/"
%PY% -m http.server %PORT% --bind 127.0.0.1
