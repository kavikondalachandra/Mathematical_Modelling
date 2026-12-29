@echo off
title MathModel Studio - Launcher
color 0B
cls
echo ==============================================================================
echo                      MATHMODEL STUDIO (2026 EDITION)
echo                   Concept ^& Design by K.S.Chandra 2026
echo   Textbook Reference: Mathematical Modeling: Models, Analysis and Applications
echo                Author: Sandip Banerjee, IIT Roorkee (CRC Press)
echo ==============================================================================
echo.
echo [*] Starting Vite server and opening your web browser...
echo.

cd /d "%~dp0"

:: Wait 2 seconds for Vite to listen, then open the default web browser
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start "" http://localhost:5173"

:: Run Vite directly with Node (avoids cmd.exe issues with '&' in folder paths)
node ".\node_modules\vite\bin\vite.js" --port 5173

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [!] Server exited or encountered an issue.
    pause
)
