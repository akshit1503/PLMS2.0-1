@echo off
REM Parking Lot Management System - Quick Start Script for Windows

echo ========================================
echo Parking Lot Management System - Quick Start
echo ========================================
echo.

REM Check if MongoDB is running
echo Checking MongoDB...
sc query MongoDB | find "RUNNING" >nul
if errorlevel 1 (
    echo MongoDB is not running!
    echo Please start MongoDB service from Services
    echo Press any key to exit...
    pause >nul
    exit /b 1
)
echo MongoDB is running
echo.

REM Check if virtual environment exists
if not exist "backend\venv" (
    echo Creating Python virtual environment...
    cd backend
    python -m venv venv
    cd ..
    echo Virtual environment created
) else (
    echo Virtual environment exists
)
echo.

REM Check if backend dependencies are installed
if not exist "backend\venv\Scripts\uvicorn.exe" (
    echo Installing backend dependencies...
    cd backend
    call venv\Scripts\activate
    pip install -r requirements.txt
    cd ..
    echo Backend dependencies installed
) else (
    echo Backend dependencies installed
)
echo.

REM Check if frontend dependencies are installed
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend
    call yarn install
    cd ..
    echo Frontend dependencies installed
) else (
    echo Frontend dependencies installed
)
echo.

REM Check if .env files exist
if not exist "backend\.env" (
    echo Creating backend .env file...
    copy backend\.env.example backend\.env
    echo Backend .env created (please edit if needed)
) else (
    echo Backend .env exists
)

if not exist "frontend\.env" (
    echo Creating frontend .env file...
    copy frontend\.env.example frontend\.env
    echo Frontend .env created (please edit if needed)
) else (
    echo Frontend .env exists
)
echo.

REM Ask if user wants to seed database
set /p seed_choice="Do you want to seed the database with sample data? (y/n): "
if /i "%seed_choice%"=="y" (
    echo Seeding database...
    cd backend
    call venv\Scripts\activate
    python seed_data.py
    cd ..
    echo.
)

echo Setup complete!
echo.
echo Starting application...
echo.
echo Opening 2 command windows:
echo   1. Backend (http://localhost:8001)
echo   2. Frontend (http://localhost:3000)
echo.
echo Press Ctrl+C in each window to stop the servers
echo.

REM Start backend in new window
start "Backend Server" cmd /k "cd /d %cd%\backend && venv\Scripts\activate && uvicorn server:app --host 0.0.0.0 --port 8001 --reload"

REM Wait a bit for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend in new window
start "Frontend Server" cmd /k "cd /d %cd%\frontend && yarn start"

echo.
echo Application starting!
echo.
echo Access the application at: http://localhost:3000
echo API Documentation at: http://localhost:8001/docs
echo.
echo Login with: admin@college.edu (OTP will be shown on screen)
echo.
pause
