# Authentication Setup Guide

This guide will help you set up authentication for the Gismap GIS Editor.

## Quick Start

### Option 1: Use the Setup Script (Recommended)

1. **Install JWT dependency:**

   ```bash
   cd backend
   pip install djangorestframework-simplejwt==5.3.0
   ```

2. **Run the setup script:**

   ```bash
   python setup_auth.py
   ```

   This will:

   - Run database migrations
   - Create a superuser (you'll be prompted for credentials)
   - Create a demo user (username: `demo`, password: `demo123`)
   - Show all available credentials

3. **Start the servers:**

   ```bash
   # Terminal 1 - Backend
   cd backend
   python manage.py runserver

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

4. **Access the application:**
   - Open http://localhost:3000
   - Use the credentials from the setup script to login

### Option 2: Manual Setup

1. **Install dependencies:**

   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Run migrations:**

   ```bash
   python manage.py migrate
   ```

3. **Create a superuser:**

   ```bash
   python manage.py createsuperuser
   ```

4. **Start the servers:**

   ```bash
   # Terminal 1 - Backend
   cd backend
   python manage.py runserver

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

## Default Credentials

After running the setup script, you'll have these users available:

### Demo User (for testing)

- **Username:** `demo`
- **Password:** `demo123`
- **Email:** `demo@example.com`

### Superuser (for admin access)

- **Username:** `admin` (or whatever you chose)
- **Password:** (whatever you set)
- **Email:** `admin@example.com`

## Authentication Features

### Frontend Features

- ✅ Login form with username/password
- ✅ Signup form for new users
- ✅ Automatic token refresh
- ✅ Logout functionality
- ✅ Protected routes
- ✅ Development mode (bypass auth)

### Backend Features

- ✅ JWT token authentication
- ✅ User registration endpoint
- ✅ User login endpoint
- ✅ Token refresh endpoint
- ✅ Protected API endpoints
- ✅ User management

## API Endpoints

### Authentication

- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Login user
- `POST /api/auth/refresh/` - Refresh JWT token

### Protected Endpoints (require authentication)

- `GET /api/categories/` - Get categories
- `GET /api/maps/` - Get user's maps
- `POST /api/maps/` - Create new map
- `GET /api/maps/{id}/` - Get specific map
- `PUT /api/maps/{id}/update_polygons/` - Update map polygons
- `GET /api/maps/{id}/geojson/` - Get map as GeoJSON
- `GET /api/maps/{id}/legend/` - Get map legend data

## Development Mode

For development, you can bypass authentication by setting:

```bash
# In your terminal or .env file
VITE_BYPASS_AUTH=true
```

This will:

- Skip the login form
- Use mock authentication
- Allow access to all features without real authentication

## Troubleshooting

### "Authentication credentials were not provided" Error

This error occurs when:

1. Authentication is enabled but no valid token is available
2. The backend requires authentication but the frontend isn't sending tokens

**Solutions:**

1. **For development:** Set `VITE_BYPASS_AUTH=true`
2. **For testing:** Use the demo credentials (`demo`/`demo123`)
3. **For production:** Ensure proper authentication setup

### Login Form Not Showing

If you expect a login form but don't see one:

1. Check that `VITE_BYPASS_AUTH=false`
2. Clear browser localStorage
3. Refresh the page

### Registration Fails

If user registration fails:

1. Check that the backend is running
2. Verify the API endpoint is accessible
3. Check the browser console for error details
4. Ensure the backend has the JWT package installed

### API Calls Failing

If API calls are failing with authentication errors:

1. Check the browser console for error details
2. Verify the backend is running and accessible
3. Check that the API endpoints are correctly configured
4. Ensure the JWT tokens are being sent correctly

## Security Notes

- **Never** set `VITE_BYPASS_AUTH=true` in production
- **Never** commit real authentication tokens to version control
- Use environment variables for sensitive configuration
- Implement proper token refresh and logout functionality
- Use HTTPS in production

## File Structure

```
backend/
├── maps/
│   ├── auth_views.py          # Authentication views
│   ├── views.py               # Main API views
│   ├── urls.py                # URL routing
│   └── models.py              # Database models
├── gismap/
│   └── settings.py            # Django settings
├── requirements.txt           # Python dependencies
└── setup_auth.py             # Authentication setup script

frontend/
├── src/
│   ├── components/
│   │   ├── LoginForm.tsx      # Login component
│   │   └── SignupForm.tsx     # Signup component
│   ├── services/
│   │   ├── auth.ts            # Authentication service
│   │   └── api.ts             # API service
│   └── config/
│       └── development.ts     # Development config
└── package.json               # Node dependencies
```

## Next Steps

1. **Test the authentication flow** using the demo credentials
2. **Create additional users** through the signup form
3. **Test the protected API endpoints** to ensure they work correctly
4. **Customize the authentication** as needed for your use case
5. **Deploy with proper security** settings for production

---

For more information, see the main [README.md](./README.md) file.
