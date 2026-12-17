@echo off
title Stop SmartHire
echo Stopping SmartHire Backend and Frontend...
powershell -NoProfile -Command "foreach ($port in @(8000, 5173)) { Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }"
echo SmartHire stopped.
timeout /t 2 >nul
