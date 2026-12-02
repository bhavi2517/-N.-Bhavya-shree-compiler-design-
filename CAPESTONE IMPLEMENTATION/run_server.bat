@echo off
title Secure Platform - Local Server
echo.
echo  ==============================================
echo   Secure Software Development Platform
echo   Server: http://localhost:3000
echo  ==============================================
echo.
cd /d "%~dp0"
python server.py
if errorlevel 1 (
    echo.
    echo  [ERROR] Python not found.
    echo  Install Python from https://python.org
    pause
)
