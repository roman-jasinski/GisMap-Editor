#!/usr/bin/env node
/**
 * Setup script for Gismap frontend development environment.
 * This script installs dependencies and sets up the development environment.
 */

import { execSync } from "child_process";
import { existsSync } from "fs";
import { join } from "path";

const colors = {
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  reset: "\x1b[0m",
  bold: "\x1b[1m",
};

function log(message, color = "reset") {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function runCommand(command, description) {
  log(`🔄 ${description}...`, "blue");
  try {
    execSync(command, { stdio: "inherit" });
    log(`✅ ${description} completed successfully`, "green");
  } catch (error) {
    log(`❌ ${description} failed:`, "red");
    log(error.message, "red");
    process.exit(1);
  }
}

function main() {
  log("🚀 Setting up Gismap Frontend Development Environment", "bold");
  log("=".repeat(60), "blue");

  // Check if package.json exists
  if (!existsSync("package.json")) {
    log(
      "❌ package.json not found. Please run this script from the frontend directory.",
      "red"
    );
    process.exit(1);
  }

  // Check Node.js version
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.slice(1).split(".")[0]);

  if (majorVersion < 18) {
    log("❌ Node.js 18 or higher is required", "red");
    log(`Current version: ${nodeVersion}`, "yellow");
    process.exit(1);
  }

  log(`✅ Node.js ${nodeVersion} detected`, "green");

  // Install dependencies
  runCommand("npm install", "Installing dependencies");

  // Create .env file if it doesn't exist
  if (!existsSync(".env")) {
    const envContent = `# Frontend Environment Variables
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=Gismap GIS Editor
VITE_APP_VERSION=1.0.0
`;

    try {
      require("fs").writeFileSync(".env", envContent);
      log("✅ Created .env file", "green");
    } catch (error) {
      log(
        "⚠️  Could not create .env file. Please create it manually.",
        "yellow"
      );
    }
  } else {
    log("✅ .env file already exists", "green");
  }

  log("\n" + "=".repeat(60), "blue");
  log("🎉 Frontend setup completed successfully!", "bold");
  log("\nNext steps:", "blue");
  log("1. Start the development server:", "yellow");
  log("   npm run dev", "green");
  log("2. Open your browser to http://localhost:3000", "yellow");
  log("3. Make sure the backend is running on http://localhost:8000", "yellow");
  log("\nAvailable scripts:", "blue");
  log("  npm run dev     - Start development server", "green");
  log("  npm run build   - Build for production", "green");
  log("  npm run preview - Preview production build", "green");
  log("  npm run lint    - Run ESLint", "green");
  log("  npm run type-check - Run TypeScript type checking", "green");
}

main();
