@echo off
title Secure Platform - Open in VS Code
echo.
echo  ==============================================
echo   Opening SecurePlatform in VS Code...
echo  ==============================================
echo.
cd /d "%~dp0"
code .
if errorlevel 1 (
    echo  [ERROR] VS Code not found in PATH.
    echo  Please open VS Code manually and use:
    echo  File - Open Folder - Select this folder
    pause
) else (
    echo  [OK] VS Code opened!
)
