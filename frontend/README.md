# Gismap GIS Editor - Frontend

A modern, production-ready web GIS editor built with React, TypeScript, Vite, and OpenLayers. This frontend provides an intuitive interface for creating, editing, and managing geospatial polygon data.

## 🚀 Features

### Core Functionality

- **Interactive Map Editing**: Draw, edit, and delete polygons using OpenLayers
- **Category Management**: Assign polygons to predefined categories with color coding
- **Real-time Legend**: Dynamic legend showing category statistics and areas
- **Undo/Redo System**: Full history management with keyboard shortcuts
- **Save Operations**: Persist changes to Django backend
- **Responsive Design**: Works on desktop, tablet, and mobile devices

### Technical Features

- **TypeScript**: Full type safety throughout the application
- **Redux Toolkit**: Predictable state management with RTK Query
- **OpenLayers Integration**: Professional-grade mapping capabilities
- **Modern React**: Hooks, functional components, and best practices
- **Vite Build System**: Fast development and optimized production builds
- **ESLint**: Code quality and consistency enforcement

## 🏗️ Architecture

### State Management

The application uses Redux Toolkit with three main slices:

- **Map Slice**: Manages map data, polygons, categories, and API calls
- **UI Slice**: Handles UI state (selected items, modes, panel visibility)
- **History Slice**: Implements undo/redo functionality with state snapshots

### Component Structure

```
src/
├── components/
│   ├── GISMap.tsx          # Main map component with OpenLayers
│   ├── MapLegend.tsx       # Dynamic legend with statistics
│   └── Toolbar.tsx         # Toolbar with tools and controls
├── store/
│   ├── slices/             # Redux slices
│   ├── middleware/         # Custom middleware
│   └── index.ts           # Store configuration
├── services/
│   └── api.ts             # API service layer
├── types/
│   └── index.ts           # TypeScript type definitions
└── App.tsx                # Main application component
```

## 🛠️ Development

### Prerequisites

- Node.js 18.0.0 or higher
- npm or yarn package manager
- Backend Django server running on port 8000

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint

# Type checking
npm run type-check
```

### Development Server

The development server runs on `http://localhost:3000` with:

- Hot module replacement (HMR)
- Automatic browser refresh
- Proxy to Django backend (`/api` → `http://localhost:8000`)
- Source maps for debugging

## 🎯 Usage

### Drawing Polygons

1. Select a category from the toolbar
2. Click the "Draw" button to enter drawing mode
3. Click on the map to create polygon vertices
4. Double-click to complete the polygon

### Editing Polygons

1. Click the "Edit" button to enter editing mode
2. Click and drag polygon vertices to modify shapes
3. Select polygons to change their category or delete them

### Undo/Redo

- **Undo**: `Ctrl+Z` or click the Undo button
- **Redo**: `Ctrl+Shift+Z` or click the Redo button
- History is automatically tracked for all polygon operations

### Saving Changes

- **Save**: `Ctrl+S` or click the Save button
- Changes are sent to the Django backend
- Success/error feedback is provided

### Keyboard Shortcuts

- `Ctrl+Z`: Undo
- `Ctrl+Shift+Z`: Redo
- `Ctrl+S`: Save
- `Delete`: Delete selected polygon
- `Escape`: Cancel current operation

## 🔧 Configuration

### API Configuration

The API service is configured in `src/services/api.ts`:

- Base URL: `/api` (proxied to Django backend)
- Timeout: 10 seconds
- Automatic auth token handling

### Map Configuration

OpenLayers map settings in `src/components/GISMap.tsx`:

- Projection: EPSG:3857 (Web Mercator)
- Base layer: OpenStreetMap
- Default center: [0, 0]
- Default zoom: 2

### History Configuration

Undo/redo settings in `src/store/slices/historySlice.ts`:

- Max history size: 50 states
- Automatic cleanup of old states
- Deep copying of polygon data

## 📱 Responsive Design

The application is fully responsive with breakpoints:

- **Desktop**: Full sidebar layout with toolbar and legend
- **Tablet**: Collapsible sidebars with touch-friendly controls
- **Mobile**: Stacked layout with bottom toolbar

## 🎨 Styling

### CSS Architecture

- **Global Styles**: `src/index.css` - Reset, base styles, utilities
- **Component Styles**: `src/App.css` - App-specific styles and components
- **Responsive Design**: Mobile-first approach with media queries
- **Theme**: Modern, clean design with consistent spacing and colors

### Color Scheme

- Primary: #007bff (Blue)
- Success: #28a745 (Green)
- Danger: #dc3545 (Red)
- Warning: #ffc107 (Yellow)
- Info: #17a2b8 (Cyan)

## 🔌 API Integration

### Endpoints Used

- `GET /api/maps/` - List user maps
- `GET /api/maps/{id}/` - Get map details
- `GET /api/maps/{id}/geojson/` - Get map as GeoJSON
- `PUT /api/maps/{id}/update_polygons/` - Save polygon changes
- `GET /api/categories/` - Get available categories
- `GET /api/maps/{id}/legend/` - Get legend data

### Data Flow

1. Load categories and map data on app start
2. Convert GeoJSON to internal polygon format
3. Track all changes in Redux state
4. Send bulk updates to backend on save
5. Handle success/error responses

## 🧪 Testing

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

### Manual Testing

- Test all drawing and editing operations
- Verify undo/redo functionality
- Test save operations with network errors
- Check responsive behavior on different screen sizes

## 🚀 Production Build

### Build Process

```bash
npm run build
```

### Output

- Optimized JavaScript bundles
- Minified CSS
- Source maps for debugging
- Static assets in `dist/` directory

### Deployment

The built application can be served by any static file server:

- Nginx
- Apache
- CDN (CloudFront, Cloudflare)
- Docker container

## 🔧 Troubleshooting

### Common Issues

**Map not loading**

- Check if Django backend is running on port 8000
- Verify API proxy configuration in `vite.config.ts`
- Check browser console for CORS errors

**Undo/Redo not working**

- Ensure history middleware is properly configured
- Check if actions are being tracked in `historyMiddleware.ts`
- Verify Redux DevTools for state changes

**Styling issues**

- Clear browser cache
- Check CSS import order
- Verify responsive breakpoints

**TypeScript errors**

- Run `npm run type-check` for detailed errors
- Ensure all types are properly imported
- Check for missing dependencies

## 📚 Dependencies

### Core Dependencies

- **React 18**: UI library
- **TypeScript**: Type safety
- **Vite**: Build tool and dev server
- **Redux Toolkit**: State management
- **OpenLayers**: Mapping library
- **Axios**: HTTP client

### Development Dependencies

- **ESLint**: Code linting
- **@typescript-eslint**: TypeScript linting rules
- **@vitejs/plugin-react**: Vite React plugin

## 🤝 Contributing

### Code Style

- Use TypeScript for all new code
- Follow ESLint rules and fix warnings
- Use functional components with hooks
- Implement proper error handling
- Add JSDoc comments for complex functions

### Git Workflow

1. Create feature branch from `main`
2. Make changes with descriptive commits
3. Run linting and type checking
4. Test thoroughly
5. Create pull request

## 📄 License

This project is part of the Gismap GIS Editor case study. See the main project README for license information.

## 🆘 Support

For technical questions or issues:

1. Check this README and troubleshooting section
2. Review the code comments and type definitions
3. Check browser console for error messages
4. Verify backend API responses

---

**Built with ❤️ for the Gismap GIS Editor case study**
