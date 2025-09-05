// Development configuration for bypassing authentication during development

export const DEV_CONFIG = {
  // Set to true to bypass authentication for development
  BYPASS_AUTH: import.meta.env.VITE_BYPASS_AUTH === 'true',
  
  // Default development credentials (only used if BYPASS_AUTH is false)
  DEFAULT_CREDENTIALS: {
    username: 'admin',
    password: 'admin123',
  },
  
  // Mock authentication for development
  MOCK_AUTH: import.meta.env.VITE_MOCK_AUTH === 'true',
};

// Mock authentication service for development
export const mockAuthService = {
  isAuthenticated: () => true,
  getToken: () => 'mock-token-for-development',
  getAuthHeader: () => 'Bearer mock-token-for-development',
  login: async () => {
    // Simulate login delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      access: 'mock-access-token',
      refresh: 'mock-refresh-token',
      user: {
        id: 1,
        username: 'admin',
        email: 'admin@example.com',
        first_name: 'Admin',
        last_name: 'User',
      },
    };
  },
  logout: () => {
    console.log('Mock logout');
  },
};
