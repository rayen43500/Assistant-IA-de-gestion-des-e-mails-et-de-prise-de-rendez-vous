@echo off
REM Demarre le service IA Python (FastAPI) sur http://127.0.0.1:8000
REM Utilise l'environnement isole .venv (cree automatiquement au premier lancement)
chcp 65001 >nul
setlocal
cd /d "%~dp0"

if not exist .venv\Scripts\python.exe (
  echo [Installation] creation de l'environnement Python .venv ...
  py -3.12 -m venv .venv 2>nul || py -3.11 -m venv .venv 2>nul || python -m venv .venv || (
    echo [ERREUR] Aucun Python 3.11+ avec pip trouve. Installez Python 3.12 depuis python.org.
    exit /b 1
  )
  .venv\Scripts\python.exe -m pip install --upgrade pip
  .venv\Scripts\python.exe -m pip install -r requirements-dev.txt || exit /b 1
)

.venv\Scripts\python.exe main.py
