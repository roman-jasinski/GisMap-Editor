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
- GeoDjango
- Django REST Framework
- PostgreSQL with PostGIS
- Django REST Framework GIS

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
- **PostgreSQL 12+** with PostGIS extension
- **Git** for version control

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
- ✅ Run database migrations (if PostgreSQL is available)

### Manual Setup

#### Backend Setup (Python venv)

1. Create and activate virtual environment:

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Set up environment variables:

```bash
cp env.example .env
# Edit .env with your database credentials
```

4. Run migrations:

```bash
python manage.py migrate
```

5. Start the development server:

```bash
python run.py
# Or: python manage.py runserver
```

#### Frontend Setup (Vite + React 19)

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Set up environment variables:

```bash
cp env.example .env
# Edit .env if needed
```

3. Start the development server:

```bash
npm run dev
```

## Architecture Overview

### Backend Architecture

- **Models**: GeoDjango models with SRID 25832 for Danish coordinate system
- **API**: RESTful endpoints with proper serialization
- **Database**: PostgreSQL with PostGIS for spatial operations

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
