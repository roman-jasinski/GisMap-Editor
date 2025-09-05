#!/usr/bin/env node

/**
 * Frontend Setup Script for Gismap GIS Editor
 *
 * This script sets up the frontend development environment
 * and provides helpful commands for development.
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

console.log("🚀 Setting up Gismap GIS Editor Frontend...\n");

// Check Node.js version
const nodeVersion = process.version;
const requiredVersion = "18.0.0";
const currentVersion = nodeVersion.slice(1); // Remove 'v' prefix

if (compareVersions(currentVersion, requiredVersion) < 0) {
  console.error(`❌ Node.js version ${requiredVersion} or higher is required.`);
  console.error(`   Current version: ${nodeVersion}`);
  process.exit(1);
}

console.log(`✅ Node.js version: ${nodeVersion}`);

// Check if package.json exists
const packageJsonPath = path.join(__dirname, "package.json");
if (!fs.existsSync(packageJsonPath)) {
  console.error(
    "❌ package.json not found. Please run this script from the frontend directory."
  );
  process.exit(1);
}

// Install dependencies
console.log("\n📦 Installing dependencies...");
try {
  execSync("npm install", { stdio: "inherit", cwd: __dirname });
  console.log("✅ Dependencies installed successfully");
} catch (error) {
  console.error("❌ Failed to install dependencies:", error.message);
  process.exit(1);
}

// Create .env.local if it doesn't exist
const envPath = path.join(__dirname, ".env.local");
if (!fs.existsSync(envPath)) {
  console.log("\n📝 Creating .env.local file...");
  const envContent = `# Frontend Environment Variables
# Copy from .env.example and modify as needed

# API Configuration
VITE_API_BASE_URL=http://localhost:8000/api
VITE_API_TIMEOUT=10000

# Map Configuration
VITE_DEFAULT_MAP_CENTER_LON=0
VITE_DEFAULT_MAP_CENTER_LAT=0
VITE_DEFAULT_MAP_ZOOM=2
VITE_DEFAULT_MAP_PROJECTION=EPSG:3857

# History Configuration
VITE_MAX_HISTORY_SIZE=50

# Development Configuration
VITE_DEV_SERVER_PORT=3000
VITE_DEV_SERVER_HOST=localhost

# Feature Flags
VITE_ENABLE_DEVTOOLS=true
VITE_ENABLE_LOGGING=true
`;

  fs.writeFileSync(envPath, envContent);
  console.log("✅ .env.local file created");
}

// Run type checking
console.log("\n🔍 Running type checking...");
try {
  execSync("npm run type-check", { stdio: "inherit", cwd: __dirname });
  console.log("✅ Type checking passed");
} catch (error) {
  console.warn("⚠️  Type checking failed. Please fix TypeScript errors.");
}

// Run linting
console.log("\n🧹 Running linting...");
try {
  execSync("npm run lint", { stdio: "inherit", cwd: __dirname });
  console.log("✅ Linting passed");
} catch (error) {
  console.warn("⚠️  Linting failed. Please fix ESLint errors.");
}

console.log("\n🎉 Frontend setup completed successfully!");
console.log("\n📋 Available commands:");
console.log("  npm run dev          - Start development server");
console.log("  npm run build        - Build for production");
console.log("  npm run preview      - Preview production build");
console.log("  npm run lint         - Run ESLint");
console.log("  npm run type-check   - Run TypeScript checking");
console.log("\n🌐 Development server will run on http://localhost:3000");
console.log(
  "🔗 Make sure the Django backend is running on http://localhost:8000"
);

// Helper function to compare versions
function compareVersions(version1, version2) {
  const v1parts = version1.split(".").map(Number);
  const v2parts = version2.split(".").map(Number);

  for (let i = 0; i < Math.max(v1parts.length, v2parts.length); i++) {
    const v1part = v1parts[i] || 0;
    const v2part = v2parts[i] || 0;

    if (v1part > v2part) return 1;
    if (v1part < v2part) return -1;
  }

  return 0;
}
