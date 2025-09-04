#!/bin/bash

# Gismap GIS Editor - Complete Setup Script
# This script sets up both backend and frontend development environments

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}🔄 $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_header() {
    echo -e "${BOLD}${BLUE}$1${NC}"
    echo -e "${BLUE}$(printf '=%.0s' {1..60})${NC}"
}

# Check if we're in the right directory
if [ ! -f "README.md" ] || [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    print_error "Please run this script from the project root directory"
    exit 1
fi

print_header "🚀 Setting up Gismap GIS Editor Development Environment"

# Check system requirements
print_status "Checking system requirements..."

# Check Python
if ! command -v python3 &> /dev/null; then
    print_error "Python 3.8+ is required but not installed"
    exit 1
fi

PYTHON_VERSION=$(python3 -c 'import sys; print(".".join(map(str, sys.version_info[:2])))')
print_success "Python $PYTHON_VERSION detected"

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js 18+ is required but not installed"
    exit 1
fi

NODE_VERSION=$(node --version)
print_success "Node.js $NODE_VERSION detected"

# Check PostgreSQL (optional)
if command -v psql &> /dev/null; then
    print_success "PostgreSQL detected"
else
    print_warning "PostgreSQL not found. You'll need to install it for the backend to work"
fi

echo ""

# Setup Backend
print_header "Setting up Backend (Django/GeoDjango)"

cd backend

# Check if virtual environment already exists
if [ -d "venv" ]; then
    print_warning "Virtual environment already exists. Skipping creation."
else
    print_status "Creating Python virtual environment..."
    python3 -m venv venv
    print_success "Virtual environment created"
fi

# Activate virtual environment and install dependencies
print_status "Activating virtual environment and installing dependencies..."
source venv/bin/activate

# Upgrade pip
pip install --upgrade pip > /dev/null 2>&1

# Install requirements
pip install -r requirements.txt > /dev/null 2>&1
print_success "Python dependencies installed"

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    if [ -f "env.example" ]; then
        cp env.example .env
        print_success "Created .env file from template"
    else
        print_warning "No env.example found. Please create .env manually"
    fi
else
    print_success ".env file already exists"
fi

# Run Django migrations (if database is available)
print_status "Running Django migrations..."
if python manage.py migrate --check > /dev/null 2>&1; then
    print_success "Database migrations up to date"
else
    print_warning "Database not available. Please set up PostgreSQL and run migrations manually:"
    print_warning "  python manage.py migrate"
fi

deactivate
cd ..

echo ""

# Setup Frontend
print_header "Setting up Frontend (React 19 + Vite)"

cd frontend

# Install dependencies
print_status "Installing Node.js dependencies..."
npm install > /dev/null 2>&1
print_success "Node.js dependencies installed"

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    if [ -f "env.example" ]; then
        cp env.example .env
        print_success "Created .env file from template"
    else
        print_warning "No env.example found. Please create .env manually"
    fi
else
    print_success ".env file already exists"
fi

cd ..

echo ""

# Final instructions
print_header "🎉 Setup Complete!"

echo -e "${GREEN}Your Gismap GIS Editor development environment is ready!${NC}"
echo ""

echo -e "${BOLD}Backend (Django/GeoDjango):${NC}"
echo "  📁 Location: ./backend"
echo "  🐍 Python: $PYTHON_VERSION"
echo "  📦 Virtual Environment: ./backend/venv"
echo "  🚀 Start: cd backend && python run.py"
echo "  🌐 URL: http://localhost:8000"
echo ""

echo -e "${BOLD}Frontend (React 19 + Vite):${NC}"
echo "  📁 Location: ./frontend"
echo "  🟢 Node.js: $NODE_VERSION"
echo "  📦 Dependencies: ./frontend/node_modules"
echo "  🚀 Start: cd frontend && npm run dev"
echo "  🌐 URL: http://localhost:3000"
echo ""

echo -e "${BOLD}Quick Start:${NC}"
echo "  1. Start backend: ${YELLOW}cd backend && python run.py${NC}"
echo "  2. Start frontend: ${YELLOW}cd frontend && npm run dev${NC}"
echo "  3. Open browser: ${YELLOW}http://localhost:3000${NC}"
echo ""

echo -e "${BOLD}Database Setup:${NC}"
echo "  1. Install PostgreSQL with PostGIS extension"
echo "  2. Create database: ${YELLOW}createdb gismap${NC}"
echo "  3. Run migrations: ${YELLOW}cd backend && source venv/bin/activate && python manage.py migrate${NC}"
echo "  4. Create superuser: ${YELLOW}python manage.py createsuperuser${NC}"
echo ""

echo -e "${BOLD}Documentation:${NC}"
echo "  📖 README.md - Project overview and setup"
echo "  📖 SOLUTION_DOCUMENTATION.md - Technical details"
echo "  📖 DEPLOYMENT.md - Production deployment guide"
echo ""

print_success "Happy coding! 🎉"
