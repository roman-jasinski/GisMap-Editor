#!/usr/bin/env python3
"""
Setup script for Gismap backend development environment.
This script creates a virtual environment and installs dependencies.
"""

import os
import sys
import subprocess
import platform
from pathlib import Path

def run_command(command, description):
    """Run a command and handle errors."""
    print(f"🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        return result
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed:")
        print(f"Error: {e.stderr}")
        sys.exit(1)

def main():
    """Main setup function."""
    print("🚀 Setting up Gismap Backend Development Environment")
    print("=" * 60)
    
    # Check Python version
    python_version = sys.version_info
    if python_version < (3, 8):
        print("❌ Python 3.8 or higher is required")
        sys.exit(1)
    
    print(f"✅ Python {python_version.major}.{python_version.minor}.{python_version.micro} detected")
    
    # Get the directory where this script is located
    script_dir = Path(__file__).parent.absolute()
    venv_path = script_dir / "venv"
    
    # Create virtual environment
    if not venv_path.exists():
        run_command(f"python -m venv {venv_path}", "Creating virtual environment")
    else:
        print("✅ Virtual environment already exists")
    
    # Determine the correct pip and python paths
    if platform.system() == "Windows":
        pip_path = venv_path / "Scripts" / "pip.exe"
        python_path = venv_path / "Scripts" / "python.exe"
    else:
        pip_path = venv_path / "bin" / "pip"
        python_path = venv_path / "bin" / "python"
    
    # Upgrade pip
    run_command(f'"{pip_path}" install --upgrade pip', "Upgrading pip")
    
    # Install requirements
    requirements_file = script_dir / "requirements.txt"
    run_command(f'"{pip_path}" install -r "{requirements_file}"', "Installing Python dependencies")
    
    # Create .env file if it doesn't exist
    env_file = script_dir / ".env"
    if not env_file.exists():
        env_example = script_dir / "env.example"
        if env_example.exists():
            run_command(f'copy "{env_example}" "{env_file}"' if platform.system() == "Windows" else f'cp "{env_example}" "{env_file}"', "Creating .env file from template")
        else:
            print("⚠️  No env.example file found. Please create .env manually.")
    
    print("\n" + "=" * 60)
    print("🎉 Backend setup completed successfully!")
    print("\nNext steps:")
    print(f"1. Activate the virtual environment:")
    if platform.system() == "Windows":
        print(f"   {venv_path}\\Scripts\\activate")
    else:
        print(f"   source {venv_path}/bin/activate")
    print("2. Run database migrations:")
    print(f"   {python_path} manage.py migrate")
    print("3. Create a superuser:")
    print(f"   {python_path} manage.py createsuperuser")
    print("4. Start the development server:")
    print(f"   {python_path} manage.py runserver")
    print("\nFor production deployment, see DEPLOYMENT.md")

if __name__ == "__main__":
    main()
