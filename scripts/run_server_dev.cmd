@echo off
REM FastAPI backend for React dev (no browser — use scripts\run_client_dev.cmd in another terminal)
cd /d "%~dp0..\backend"

if not exist .venv (
  echo Creating Python virtual environment...
  python -m venv .venv
  if errorlevel 1 (
    echo Failed to create .venv — is Python on PATH?
    exit /b 1
  )
)

call .venv\Scripts\activate.bat
if errorlevel 1 (
  echo Failed to activate .venv
  exit /b 1
)

python -c "import fastapi, uvicorn" 2>nul
if errorlevel 1 (
  echo Installing backend dependencies...
  pip install -r requirements.txt
  if errorlevel 1 (
    echo pip install failed
    exit /b 1
  )
)

echo Starting API on http://127.0.0.1:8000  (docs: /docs)
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000 %*
