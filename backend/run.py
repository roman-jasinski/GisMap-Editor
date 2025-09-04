#!/usr/bin/env python3
"""
Development server runner for Gismap backend.
This script activates the virtual environment and runs the Django development server.
"""

import os
import sys
import subprocess
import platform
from pathlib import Path

def main():
    """Run the Django development server."""
    script_dir = Path(__file__).parent.absolute()
    venv_path = script_dir / "venv"
    
    # Determine the correct python path
    if platform.system() == "Windows":
        python_path = venv_path / "Scripts" / "python.exe"
    else:
        python_path = venv_path / "bin" / "python"
    
    if not python_path.exists():
        print("❌ Virtual environment not found. Please run setup.py first.")
        sys.exit(1)
    
    # Set Django settings module
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gismap.settings')
    
    print("🚀 Starting Gismap Backend Development Server")
    print("=" * 50)
    print(f"Python: {python_path}")
    print(f"Settings: {os.environ.get('DJANGO_SETTINGS_MODULE')}")
    print("=" * 50)
    
    try:
        # Run Django development server
        subprocess.run([str(python_path), "manage.py", "runserver"], cwd=script_dir)
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
