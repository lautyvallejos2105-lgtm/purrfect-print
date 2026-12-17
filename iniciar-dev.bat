@echo off
title PurrfectPrint - Iniciando servidores...
color 0A

echo.
echo  ╔══════════════════════════════════════════╗
echo  ║       PurrfectPrint Dev Launcher         ║
echo  ╚══════════════════════════════════════════╝
echo.
echo  [1/2] Iniciando Backend (Node.js)...
start "PurrfectPrint - BACKEND" cmd /k "cd /d "%~dp0backend" && node server.js"

timeout /t 2 /nobreak >nul

echo  [2/2] Iniciando Frontend (Vite)...
start "PurrfectPrint - FRONTEND" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 3 /nobreak >nul

echo  [3/3] Abriendo panel de control...
start "" "%~dp0iniciar.html"

echo.
echo  ✓ Todo iniciado correctamente.
echo  Página principal:  http://localhost:5174
echo  Panel Operaciones: http://localhost:5174/acceso-privado-purrfect
echo.
echo  Podés cerrar esta ventana.
timeout /t 5 /nobreak >nul
exit
