@echo off
REM React dev server (proxies /api and /ws to localhost:8000)
cd /d "%~dp0..\frontend"

if not exist node_modules (
  echo Installing frontend dependencies...
  call npm install
  if errorlevel 1 (
    echo npm install failed
    exit /b 1
  )
)

call npm run dev
