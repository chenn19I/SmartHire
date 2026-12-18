@echo off
title SmartHire FastAPI Server
setlocal

set "API_DIR=%~dp0"
if "%API_DIR:~-1%"=="\" set "API_DIR=%API_DIR:~0,-1%"

pushd "%API_DIR%"

if not exist ".env" (
    copy /Y ".env.example" ".env" >nul
    echo File .env dibuat dari .env.example. Silakan isi API_KEY, PUBLIC_URL, dan token Copilot Studio.
)

if not exist ".venv\Scripts\python.exe" (
    echo Membuat virtual environment Python...
    python -m venv .venv
    if errorlevel 1 (
        echo Gagal membuat .venv. Pastikan Python 3.10+ terpasang.
        pause
        exit /b 1
    )
    echo Menginstall dependensi FastAPI...
    ".venv\Scripts\python.exe" -m pip install -r requirements.txt
)

echo Menjalankan SmartHire FastAPI di http://127.0.0.1:8001 ...
echo Docs / Swagger UI: http://127.0.0.1:8001/docs
echo OpenAPI JSON     : http://127.0.0.1:8001/openapi.json
echo.
".venv\Scripts\python.exe" -m uvicorn main:app --host 0.0.0.0 --port 8001

popd
endlocal
