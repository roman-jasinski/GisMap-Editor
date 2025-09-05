// Authentication service for handling login/logout and token management
import { DEV_CONFIG, mockAuthService } from '../config/development';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: AuthUser;
}

class AuthService {
  private readonly TOKEN_KEY = 'authToken';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';
  private readonly USER_KEY = 'authUser';

  // Check if user is authenticated
  isAuthenticated(): boolean {
    if (DEV_CONFIG.BYPASS_AUTH) {
      return true;
    }
    return !!this.getToken();
  }

  // Get stored token
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // Get stored refresh token
  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  // Get stored user data
  getUser(): AuthUser | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  // Store authentication data
  setAuthData(authResponse: AuthResponse): void {
    localStorage.setItem(this.TOKEN_KEY, authResponse.access);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, authResponse.refresh);
    localStorage.setItem(this.USER_KEY, JSON.stringify(authResponse.user));
  }

  // Clear authentication data
  clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch('/api/auth/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const authResponse: AuthResponse = await response.json();
      this.setAuthData(authResponse);
      return authResponse;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Logout user
  logout(): void {
    this.clearAuthData();
    // Redirect to login page or home
    window.location.href = '/';
  }

  // Refresh token
  async refreshToken(): Promise<string | null> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return null;
    }

    try {
      const response = await fetch('/api/auth/refresh/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh: refreshToken }),
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data = await response.json();
      localStorage.setItem(this.TOKEN_KEY, data.access);
      return data.access;
    } catch (error) {
      console.error('Token refresh error:', error);
      this.logout();
      return null;
    }
  }

  // Get authorization header
  getAuthHeader(): string | null {
    if (DEV_CONFIG.BYPASS_AUTH) {
      return 'Bearer mock-token-for-development';
    }
    const token = this.getToken();
    return token ? `Bearer ${token}` : null;
  }
}

// Export singleton instance
export const authService = new AuthService();
