import React, { useState } from "react";
import { authService, LoginCredentials } from "../services/auth";

interface LoginFormProps {
  onLoginSuccess: () => void;
  onSwitchToSignup: () => void;
  className?: string;
}

const LoginForm: React.FC<LoginFormProps> = ({
  onLoginSuccess,
  onSwitchToSignup,
  className = "",
}) => {
  const [credentials, setCredentials] = useState<LoginCredentials>({
    username: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await authService.login(credentials);
      onLoginSuccess();
    } catch (err) {
      setError("Login failed. Please check your credentials.");
      console.error("Login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className={`login-form ${className}`}>
      <div className="login-container">
        <h2>Login to Gismap GIS Editor</h2>
        <p>Please enter your credentials to access the application.</p>

        <form onSubmit={handleSubmit} className="login-form-content">
          <div className="form-group">
            <label htmlFor="username">Username:</label>
            <input
              type="text"
              id="username"
              name="username"
              value={credentials.username}
              onChange={handleInputChange}
              required
              disabled={isLoading}
              placeholder="Enter your username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              name="password"
              value={credentials.password}
              onChange={handleInputChange}
              required
              disabled={isLoading}
              placeholder="Enter your password"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="login-btn" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="form-switch">
          <p>
            Don't have an account?{" "}
            <button
              type="button"
              className="switch-btn"
              onClick={onSwitchToSignup}
              disabled={isLoading}
            >
              Sign Up
            </button>
          </p>
        </div>

        <div className="login-help">
          <p>
            <strong>For Development:</strong> If you don't have credentials, you
            may need to create a user in the Django admin or disable
            authentication in the backend settings.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
