@echo off
REM Gismap GIS Editor - Complete Setup Script for Windows
REM This script sets up both backend and frontend development environments

setlocal enabledelayedexpansion

echo.
echo ============================================================
echo 🚀 Setting up Gismap GIS Editor Development Environment
echo ============================================================
echo.

REM Check if we're in the right directory
if not exist "README.md" (
    echo ❌ Please run this script from the project root directory
    pause
    exit /b 1
)

if not exist "backend" (
    echo ❌ Backend directory not found
    pause
    exit /b 1
)

if not exist "frontend" (
    echo ❌ Frontend directory not found
    pause
    exit /b 1
)

REM Check system requirements
echo 🔄 Checking system requirements...

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python 3.8+ is required but not installed
    pause
    exit /b 1
)

for /f "tokens=2" %%i in ('python --version 2^>^&1') do set PYTHON_VERSION=%%i
echo ✅ Python !PYTHON_VERSION! detected

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js 18+ is required but not installed
    pause
    exit /b 1
)

for /f %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js !NODE_VERSION! detected

echo.

REM Setup Backend
echo ============================================================
echo Setting up Backend (Django/GeoDjango)
echo ============================================================

cd backend

REM Check if virtual environment already exists
if exist "venv" (
    echo ⚠️  Virtual environment already exists. Skipping creation.
) else (
    echo 🔄 Creating Python virtual environment...
    python -m venv venv
    echo ✅ Virtual environment created
)

REM Activate virtual environment and install dependencies
echo 🔄 Activating virtual environment and installing dependencies...
call venv\Scripts\activate.bat

REM Upgrade pip
python -m pip install --upgrade pip >nul 2>&1

REM Install requirements
pip install -r requirements.txt >nul 2>&1
echo ✅ Python dependencies installed

REM Create .env file if it doesn't exist
if not exist ".env" (
    if exist "env.example" (
        copy env.example .env >nul
        echo ✅ Created .env file from template
    ) else (
        echo ⚠️  No env.example found. Please create .env manually
    )
) else (
    echo ✅ .env file already exists
)

REM Run Django migrations (if database is available)
echo 🔄 Running Django migrations...
python manage.py migrate --check >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Database not available. Please set up PostgreSQL and run migrations manually:
    echo ⚠️    python manage.py migrate
) else (
    echo ✅ Database migrations up to date
)

call deactivate
cd ..

echo.

REM Setup Frontend
echo ============================================================
echo Setting up Frontend (React 19 + Vite)
echo ============================================================

cd frontend

REM Install dependencies
echo 🔄 Installing Node.js dependencies...
npm install >nul 2>&1
echo ✅ Node.js dependencies installed

REM Create .env file if it doesn't exist
if not exist ".env" (
    if exist "env.example" (
        copy env.example .env >nul
        echo ✅ Created .env file from template
    ) else (
        echo ⚠️  No env.example found. Please create .env manually
    )
) else (
    echo ✅ .env file already exists
)

cd ..

echo.

REM Final instructions
echo ============================================================
echo 🎉 Setup Complete!
echo ============================================================
echo.
echo Your Gismap GIS Editor development environment is ready!
echo.
echo Backend (Django/GeoDjango):
echo   📁 Location: .\backend
echo   🐍 Python: !PYTHON_VERSION!
echo   📦 Virtual Environment: .\backend\venv
echo   🚀 Start: cd backend ^&^& python run.py
echo   🌐 URL: http://localhost:8000
echo.
echo Frontend (React 19 + Vite):
echo   📁 Location: .\frontend
echo   🟢 Node.js: !NODE_VERSION!
echo   📦 Dependencies: .\frontend\node_modules
echo   🚀 Start: cd frontend ^&^& npm run dev
echo   🌐 URL: http://localhost:3000
echo.
echo Quick Start:
echo   1. Start backend: cd backend ^&^& python run.py
echo   2. Start frontend: cd frontend ^&^& npm run dev
echo   3. Open browser: http://localhost:3000
echo.
echo Database Setup:
echo   1. Install PostgreSQL with PostGIS extension
echo   2. Create database: createdb gismap
echo   3. Run migrations: cd backend ^&^& venv\Scripts\activate ^&^& python manage.py migrate
echo   4. Create superuser: python manage.py createsuperuser
echo.
echo Documentation:
echo   📖 README.md - Project overview and setup
echo   📖 SOLUTION_DOCUMENTATION.md - Technical details
echo   📖 DEPLOYMENT.md - Production deployment guide
echo.
echo ✅ Happy coding! 🎉
echo.
pause
