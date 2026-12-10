@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Wayfinder - Prototipo v4
where node >nul 2>nul
if %errorlevel%==0 (
  node server.js
  goto :fin
)
where python >nul 2>nul
if %errorlevel%==0 (
  echo Abriendo http://localhost:5180 ...
  start "" cmd /c "timeout /t 2 >nul & start http://localhost:5180"
  python -m http.server 5180
  goto :fin
)
echo No se encontro Node.js ni Python. Instala Node.js para abrir el prototipo.
:fin
pause
