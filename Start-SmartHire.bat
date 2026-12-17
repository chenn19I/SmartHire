@echo off
title SmartHire Launcher
setlocal EnableDelayedExpansion

set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"

echo ============================================
echo   SmartHire - Starting Application...
echo ============================================

set "PHP_BIN=php"
set "PHP_OPCACHE="
if exist "C:\xampp\php\php.exe" (
    set "PHP_BIN=C:\xampp\php\php.exe"
    if exist "C:\xampp\php\ext\php_opcache.dll" (
        set "PHP_OPCACHE=-d zend_extension=opcache -d opcache.enable=1 -d opcache.enable_cli=1"
    )
)

pushd "%ROOT_DIR%\backend"
if not exist "database\database.sqlite" (
    type nul > "database\database.sqlite"
)
if not exist ".env" (
    copy /Y "%ROOT_DIR%\.env.example" ".env" >nul
    "%PHP_BIN%" artisan key:generate --force
)
"%PHP_BIN%" artisan migrate --force >nul 2>&1
powershell -NoProfile -Command "if (!(Test-Path 'public\storage') -or ((Get-Item 'public\storage').Attributes -notmatch 'ReparsePoint')) { exit 1 } else { exit 0 }"
if errorlevel 1 (
    if exist "public\storage\.gitignore" del /F /Q "public\storage\.gitignore" >nul 2>&1
    if exist "public\storage" rmdir "public\storage" >nul 2>&1
    "%PHP_BIN%" artisan storage:link >nul 2>&1
)
popd

if not exist "%ROOT_DIR%\frontend\node_modules" (
    echo Installing frontend dependencies...
    pushd "%ROOT_DIR%\frontend"
    call npm install
    popd
)

powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    echo Starting Backend API (http://127.0.0.1:8000)...
    start "SmartHire Backend" /MIN cmd /c "cd /d ""%ROOT_DIR%\backend\public"" && ""%PHP_BIN%"" %PHP_OPCACHE% -S 127.0.0.1:8000 ..\vendor\laravel\framework\src\Illuminate\Foundation\resources\server.php"
) else (
    echo Backend already running on port 8000.
)

powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    echo Starting Frontend App (http://127.0.0.1:5173)...
    start "SmartHire Frontend" /MIN cmd /c "cd /d ""%ROOT_DIR%\frontend"" && npm run dev"
) else (
    echo Frontend already running on port 5173.
)

echo Waiting for services to become ready...
powershell -NoProfile -Command "$deadline = (Get-Date).AddSeconds(25); while ((Get-Date) -lt $deadline) { $b = $false; $f = $false; try { $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 8000); $c.Close(); $b = $true } catch {}; try { $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 5173); $c.Close(); $f = $true } catch {}; if ($b -and $f) { break }; Start-Sleep -Milliseconds 300 }"

start "" "http://127.0.0.1:5173"
echo SmartHire is ready at http://127.0.0.1:5173
exit /b 0
