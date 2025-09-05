# 🗺️ Gismap - GIS Editor

[![CI/CD Pipeline](https://github.com/gismap/gis-editor/workflows/CI/CD%20Pipeline/badge.svg)](https://github.com/gismap/gis-editor/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.8+](https://img.shields.io/badge/python-3.8+-blue.svg)](https://www.python.org/downloads/)
[![Node.js 18+](https://img.shields.io/badge/node.js-18+-green.svg)](https://nodejs.org/)
[![React 19](https://img.shields.io/badge/React-19-blue.svg)](https://reactjs.org/)
[![Django 5.0](https://img.shields.io/badge/Django-5.0-green.svg)](https://www.djangoproject.com/)

A production-ready web GIS editor built with Django/GeoDjango backend and React/OpenLayers frontend. Create, edit, and manage geospatial data with an intuitive web interface.

## ✨ Features

- 🗺️ **Interactive Map Editing** - Draw, edit, and delete polygons with OpenLayers
- 🏷️ **Category Management** - 10 predefined categories with color coding
- ↩️ **Undo/Redo** - Full client-side undo/redo functionality
- 📊 **Real-time Legend** - Dynamic legend with area calculations
- 🔄 **RESTful API** - Complete backend API for data persistence
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🚀 **Production Ready** - Docker, monitoring, and deployment ready

## Tech Stack

### Backend

- Django 5.0+ with Python venv
- Django REST Framework
- SQLite (development) / PostgreSQL with PostGIS (production)
- GeoDjango (production only)
- Django REST Framework GIS (production only)

### Frontend

- React 19+ with TypeScript
- Vite for fast development and building
- Redux Toolkit for state management
- OpenLayers 9+ for map rendering
- Material-UI for components

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+** with pip
- **Node.js 18+** with npm
- **Git** for version control
- **PostgreSQL 12+** with PostGIS extension (optional, for production)

### Automated Setup (Recommended)

Run the setup script to automatically configure both backend and frontend:

```bash
# Clone the repository
git clone https://github.com/gismap/gis-editor.git
cd gis-editor

# Run setup script
./setup.sh  # Linux/Mac
setup.bat   # Windows
```

This will:

- ✅ Create Python virtual environment for backend
- ✅ Install all Python dependencies
- ✅ Install all Node.js dependencies
- ✅ Set up environment files
- ✅ Run database migrations (SQLite for development)

### Manual Setup

#### Backend Setup (Python venv)

1. Navigate to backend directory:

```bash
cd backend
```

2. Create and activate virtual environment:

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows (Git Bash):
venv\\Scripts\\python.exe -m pip install --upgrade pip
# On Windows (Command Prompt):
venv\Scripts\activate
# On Linux/Mac:
source venv/bin/activate
```

3. Install dependencies:

```bash
# On Windows (Git Bash):
venv\\Scripts\\pip.exe install -r requirements.txt
# On Windows (Command Prompt) or Linux/Mac:
pip install -r requirements.txt
```

4. Set up environment variables:

```bash
cp env.example .env
# Edit .env if needed (optional for development)
```

5. Run migrations:

```bash
# On Windows (Git Bash):
venv\\Scripts\\python.exe manage.py makemigrations
venv\\Scripts\\python.exe manage.py migrate
# On Windows (Command Prompt) or Linux/Mac:
python manage.py makemigrations
python manage.py migrate
```

6. Start the development server:

```bash
# On Windows (Git Bash):
venv\\Scripts\\python.exe manage.py runserver
# On Windows (Command Prompt) or Linux/Mac:
python manage.py runserver
```

The server will start at `http://127.0.0.1:8000/`

#### Frontend Setup (Vite + React 19)

1. Navigate to frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp env.example .env
# Edit .env if needed (optional for development)
```

4. Start the development server:

```bash
npm run dev
```

The frontend will start at `http://localhost:3000/`

### ✅ Verification

After setting up both backend and frontend:

1. **Backend API**: Visit `http://127.0.0.1:8000/api/categories/` - you should see JSON data
2. **Frontend**: Visit `http://localhost:3000/` - you should see the GIS editor interface
3. **Database**: Check `backend/db.sqlite3` exists (created after migrations)

### 🚀 Quick Start Commands

```bash
# Terminal 1 - Backend
cd backend
venv\\Scripts\\python.exe manage.py runserver

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## Architecture Overview

### Backend Architecture

- **Models**: Django models with JSONField for geometry (development) or GeoDjango (production)
- **API**: RESTful endpoints with proper serialization
- **Database**: SQLite for development, PostgreSQL with PostGIS for production

### Frontend Architecture

- **State Management**: Redux Toolkit with slices for map data and UI state
- **Map Engine**: OpenLayers with custom interactions
- **Undo/Redo**: Command pattern implementation
- **Components**: Modular React components with TypeScript

## API Endpoints

- `GET /api/maps/` - Fetch all maps
- `GET /api/maps/{id}/` - Fetch specific map
- `PUT /api/maps/{id}/` - Update map with changes
- `GET /api/categories/` - Fetch available categories

## 🔧 Troubleshooting

### Common Issues

#### Backend Issues

**Issue**: `ModuleNotFoundError: No module named 'django'`

```bash
# Solution: Make sure you're using the virtual environment
# On Windows (Git Bash):
venv\\Scripts\\python.exe manage.py runserver
# On Windows (Command Prompt):
venv\Scripts\activate
python manage.py runserver
```

**Issue**: `ModuleNotFoundError: No module named 'decouple'`

```bash
# Solution: Install dependencies
venv\\Scripts\\pip.exe install -r requirements.txt
```

**Issue**: `django.db.utils.OperationalError: no such table: maps_category`

```bash
# Solution: Run migrations
venv\\Scripts\\python.exe manage.py makemigrations
venv\\Scripts\\python.exe manage.py migrate
```

**Issue**: `ImportError: Couldn't import Django. Are you sure it's installed?`

```bash
# Solution: Check if virtual environment is activated and Django is installed
venv\\Scripts\\python.exe -c "import django; print(django.get_version())"
```

#### Frontend Issues

**Issue**: `Module not found: Can't resolve '@mui/material'`

```bash
# Solution: Install dependencies
cd frontend
npm install
```

**Issue**: `ERR_CONNECTION_REFUSED` when accessing API

```bash
# Solution: Make sure backend is running on port 8000
# Check if Django server is running: http://127.0.0.1:8000/
```

### Development Notes

- **Database**: The project uses SQLite for development by default
- **GeoDjango**: Disabled for development to avoid GDAL dependencies
- **Geometry**: Stored as JSONField in development, GeoDjango fields in production
- **Ports**: Backend runs on 8000, Frontend on 3000

### Development vs Production

| Feature      | Development | Production             |
| ------------ | ----------- | ---------------------- |
| Database     | SQLite      | PostgreSQL + PostGIS   |
| Geometry     | JSONField   | GeoDjango PolygonField |
| Dependencies | Minimal     | Full GeoDjango stack   |
| Setup        | Simple      | Requires GDAL/PostGIS  |

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `npm run test` and `python manage.py test`
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to the branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

## 📚 Documentation

- [Contributing Guidelines](CONTRIBUTING.md) - How to contribute
- [Changelog](CHANGELOG.md) - Version history
- [License](LICENSE) - MIT License

## 🚀 Production Considerations

- ✅ Proper error handling and validation
- ✅ Database indexing for spatial queries
- ✅ Frontend bundle optimization
- ✅ Security best practices
- ✅ Comprehensive testing structure
- ✅ Docker containerization
- ✅ CI/CD pipeline
- ✅ Monitoring and logging

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Django](https://www.djangoproject.com/) - Web framework
- [React](https://reactjs.org/) - UI library
- [OpenLayers](https://openlayers.org/) - Map library
- [Material-UI](https://mui.com/) - Component library
- [PostGIS](https://postgis.net/) - Spatial database

---

**Made with ❤️ by the Gismap Team**
