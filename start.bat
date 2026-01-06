@echo off
REM Start script for Push Notification POC (Windows)

echo Starting Push Notification POC...
echo ================================

REM Check if required directories exist
if not exist "backend" (
    echo Error: backend directory not found!
    exit /b 1
)

if not exist "frontend" (
    echo Error: frontend directory not found!
    exit /b 1
)

REM Start Backend
echo Starting FastAPI backend...
cd backend

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate

REM Check if requirements are installed
if not exist "venv\.installed" (
    echo Installing Python dependencies...
    pip install -r requirements.txt
    type nul > venv\.installed
)

REM Start FastAPI server in new window
start "FastAPI Backend" cmd /k "python main.py"

cd ..

REM Wait a moment for backend to start
timeout /t 2 /nobreak >nul

REM Start Frontend
echo Starting Quasar frontend...
cd frontend

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing Node.js dependencies...
    call npm install
)

REM Start Quasar dev server in new window
start "Quasar Frontend" cmd /k "npm run dev"

cd ..

echo.
echo ================================
echo ✓ Services started successfully!
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:8080
echo.
echo Close the windows to stop the services
echo ================================
echo.
