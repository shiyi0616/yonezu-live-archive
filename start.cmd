@echo off
rem LIVE RECEIPT - local site launcher (double click)
setlocal EnableExtensions
set "SITE=%~dp0"
if "%SITE:~-1%"=="\" set "SITE=%SITE:~0,-1%"
set "PORT=8181"
set "PY=C:\Users\32662\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe"

powershell -NoProfile -ExecutionPolicy Bypass -Command "if (Test-NetConnection -ComputerName 127.0.0.1 -Port %PORT% -InformationLevel Quiet -WarningAction SilentlyContinue) { exit 0 } else { exit 1 }"
if not errorlevel 1 goto open

start "LIVE RECEIPT server" /min "%PY%" -m http.server %PORT% --bind 127.0.0.1 --directory "%SITE%"
ping -n 3 127.0.0.1 >nul

:open
start "" "http://127.0.0.1:%PORT%/"
endlocal
