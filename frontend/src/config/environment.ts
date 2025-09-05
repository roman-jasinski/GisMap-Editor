// Environment configuration
export const config = {
  // API Configuration
  api: {
    baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || "10000"),
  },

  // Map Configuration
  map: {
    defaultCenter: [
      parseFloat(import.meta.env.VITE_DEFAULT_MAP_CENTER_LON || "0"),
      parseFloat(import.meta.env.VITE_DEFAULT_MAP_CENTER_LAT || "0"),
    ],
    defaultZoom: parseInt(import.meta.env.VITE_DEFAULT_MAP_ZOOM || "2"),
    projection: import.meta.env.VITE_DEFAULT_MAP_PROJECTION || "EPSG:3857",
  },

  // History Configuration
  history: {
    maxSize: parseInt(import.meta.env.VITE_MAX_HISTORY_SIZE || "50"),
  },

  // Development Configuration
  dev: {
    port: parseInt(import.meta.env.VITE_DEV_SERVER_PORT || "3000"),
    host: import.meta.env.VITE_DEV_SERVER_HOST || "localhost",
  },

  // Feature Flags
  features: {
    enableDevtools: import.meta.env.VITE_ENABLE_DEVTOOLS === "true",
    enableLogging: import.meta.env.VITE_ENABLE_LOGGING === "true",
  },
};

export default config;
