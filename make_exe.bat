@echo off
REM Build a single executable for running the backend+frontend servers.
REM Requires pyinstaller and that node/npm are installed.

set PYTHON=%~dp0\venv\Scripts\python.exe
if not exist "%PYTHON%" (
  set PYTHON=python
)

%PYTHON% -m pip install --upgrade pyinstaller
%PYTHON% -m PyInstaller --noconfirm --onefile --name PLMSLocal run_app.py

echo.
echo Built: dist\PLMSLocal.exe

echo To run: dist\PLMSLocal.exe
pause
