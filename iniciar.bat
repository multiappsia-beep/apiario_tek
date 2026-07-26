@echo off
REM ============================================
REM  Apiário Tech - Launcher Windows
REM ============================================
title Apiario Tech

set DIR=%~dp0
set BACKEND_PORT=3001
set FRONTEND_PORT=5173

echo.
echo  Apiario Tech - A iniciar...
echo.

REM Verificar se node existe
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERRO] Node.js nao encontrado. Instale em: https://nodejs.org
    pause
    exit /b 1
)

REM Verificar se as dependencias estao instaladas
if not exist "%DIR%backend\node_modules" (
    echo [INFO] A instalar dependencias do backend...
    cd /d "%DIR%backend"
    call npm install
)

if not exist "%DIR%frontend\node_modules" (
    echo [INFO] A instalar dependencias do frontend...
    cd /d "%DIR%frontend"
    call npm install
)

REM Iniciar backend
echo [OK] A iniciar backend (porta %BACKEND_PORT%)...
cd /d "%DIR%backend"
start "Apiario Tech - Backend" cmd /c "npm run dev"

REM Esperar backend estar pronto
timeout /t 3 /nobreak >nul

REM Iniciar frontend
echo [OK] A iniciar frontend (porta %FRONTEND_PORT%)...
cd /d "%DIR%frontend"
start "Apiario Tech - Frontend" cmd /c "npm run dev"

REM Esperar frontend estar pronto
timeout /t 3 /nobreak >nul

REM Abrir browser
echo.
echo  ============================================
echo   Apiario Tech esta a correr!
echo   Frontend: http://localhost:%FRONTEND_PORT%
echo   Backend:  http://localhost:%BACKEND_PORT%
echo  ============================================
echo.

start http://localhost:%FRONTEND_PORT%

echo   Feche as janelas do backend/frontend para parar.
pause
