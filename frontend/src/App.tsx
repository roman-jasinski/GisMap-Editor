import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "./store";
import { fetchCategories, fetchMapById } from "./store/slices/mapSlice";
import { setShowLegend, setShowToolbar } from "./store/slices/uiSlice";
import { authService } from "./services/auth";
import GISMap from "./components/GISMap";
import MapLegend from "./components/MapLegend";
import Toolbar from "./components/Toolbar";
import LoginForm from "./components/LoginForm";
import SignupForm from "./components/SignupForm";
import "./App.css";

const App: React.FC = () => {
  const dispatch = useDispatch();
  const { categories, currentMap, isLoading, error } = useSelector(
    (state: RootState) => state.map
  );
  const { showLegend, showToolbar } = useSelector(
    (state: RootState) => state.ui
  );

  const [selectedMapId, setSelectedMapId] = useState<number | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [showSignup, setShowSignup] = useState(false);

  // Check authentication status on app start
  useEffect(() => {
    const checkAuth = () => {
      const authenticated = authService.isAuthenticated();
      setIsAuthenticated(authenticated);
      setIsCheckingAuth(false);

      if (authenticated) {
        // Load categories when authenticated
        dispatch(fetchCategories());
      }
    };

    checkAuth();
  }, [dispatch]);

  // Load map when selectedMapId changes
  useEffect(() => {
    if (selectedMapId && isAuthenticated) {
      dispatch(fetchMapById(selectedMapId));
    }
  }, [selectedMapId, isAuthenticated, dispatch]);

  // Handle successful login
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setShowSignup(false);
    dispatch(fetchCategories());
  };

  // Handle successful signup
  const handleSignupSuccess = () => {
    setIsAuthenticated(true);
    setShowSignup(false);
    dispatch(fetchCategories());
  };

  // Switch between login and signup
  const handleSwitchToSignup = () => {
    setShowSignup(true);
  };

  const handleSwitchToLogin = () => {
    setShowSignup(false);
  };

  // Handle logout
  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setSelectedMapId(null);
  };

  // Toggle UI panels
  const toggleLegend = () => {
    dispatch(setShowLegend(!showLegend));
  };

  const toggleToolbar = () => {
    dispatch(setShowToolbar(!showToolbar));
  };

  // Show loading while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="app-loading">
        <div className="loading-content">
          <div className="spinner"></div>
          <p>Loading application...</p>
        </div>
      </div>
    );
  }

  // Show login/signup form if not authenticated
  if (!isAuthenticated) {
    if (showSignup) {
      return (
        <SignupForm
          onSignupSuccess={handleSignupSuccess}
          onSwitchToLogin={handleSwitchToLogin}
        />
      );
    }
    return (
      <LoginForm
        onLoginSuccess={handleLoginSuccess}
        onSwitchToSignup={handleSwitchToSignup}
      />
    );
  }

  // Error boundary fallback
  if (error) {
    return (
      <div className="app-error">
        <div className="error-content">
          <h2>Error Loading Application</h2>
          <p>{error}</p>
          <button
            className="retry-btn"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>Gismap GIS Editor</h1>
          <div className="header-controls">
            <button
              className={`header-btn ${showToolbar ? "active" : ""}`}
              onClick={toggleToolbar}
              title="Toggle Toolbar"
            >
              🛠️ Tools
            </button>
            <button
              className={`header-btn ${showLegend ? "active" : ""}`}
              onClick={toggleLegend}
              title="Toggle Legend"
            >
              📋 Legend
            </button>
            <button
              className="header-btn logout"
              onClick={handleLogout}
              title="Logout"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {/* Toolbar */}
        {showToolbar && (
          <aside className="app-sidebar toolbar-sidebar">
            <Toolbar />
          </aside>
        )}

        {/* Map Area */}
        <section className="app-map-area">
          {isLoading ? (
            <div className="loading-overlay">
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Loading map...</p>
              </div>
            </div>
          ) : (
            <GISMap mapId={selectedMapId || undefined} className="main-map" />
          )}
        </section>

        {/* Legend */}
        {showLegend && (
          <aside className="app-sidebar legend-sidebar">
            <MapLegend />
          </aside>
        )}
      </main>

      {/* Map Selection Modal */}
      {!selectedMapId && !isLoading && (
        <div className="map-selection-modal">
          <div className="modal-content">
            <h2>Select a Map</h2>
            <p>Choose a map to start editing, or create a new one.</p>

            <div className="map-list">
              {/* This would typically be populated from an API call */}
              <div className="map-item">
                <h3>Sample Map</h3>
                <p>A sample map for demonstration</p>
                <button
                  className="select-map-btn"
                  onClick={() => setSelectedMapId(1)}
                >
                  Open Map
                </button>
              </div>
            </div>

            <div className="modal-actions">
              <button className="create-map-btn">Create New Map</button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <p>
            &copy; 2024 Gismap GIS Editor. Built with React, OpenLayers, and
            Django.
          </p>
          <div className="footer-links">
            <span>Categories: {categories.length}</span>
            {currentMap && (
              <>
                <span>•</span>
                <span>Map: {currentMap.name}</span>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
