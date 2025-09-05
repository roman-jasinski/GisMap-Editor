#!/usr/bin/env python
"""
Authentication Setup Script for Gismap GIS Editor

This script helps set up authentication for the Django backend.
"""

import os
import sys
import django
from django.core.management import execute_from_command_line

# Add the project directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Set up Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gismap.settings')
django.setup()

from django.contrib.auth.models import User
from django.core.management import call_command

def create_superuser():
    """Create a superuser if one doesn't exist."""
    if not User.objects.filter(is_superuser=True).exists():
        print("Creating superuser...")
        username = input("Enter superuser username (default: admin): ").strip() or "admin"
        email = input("Enter superuser email (default: admin@example.com): ").strip() or "admin@example.com"
        
        while True:
            password = input("Enter superuser password: ").strip()
            if len(password) >= 8:
                break
            print("Password must be at least 8 characters long.")
        
        User.objects.create_superuser(username, email, password)
        print(f"✅ Superuser '{username}' created successfully!")
    else:
        print("✅ Superuser already exists.")

def create_demo_user():
    """Create a demo user for testing."""
    username = "demo"
    email = "demo@example.com"
    password = "demo123"
    
    if not User.objects.filter(username=username).exists():
        User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name="Demo",
            last_name="User"
        )
        print(f"✅ Demo user '{username}' created successfully!")
        print(f"   Username: {username}")
        print(f"   Password: {password}")
    else:
        print(f"✅ Demo user '{username}' already exists.")

def show_credentials():
    """Show available user credentials."""
    print("\n📋 Available User Credentials:")
    print("=" * 40)
    
    users = User.objects.all()
    if not users:
        print("No users found.")
        return
    
    for user in users:
        print(f"Username: {user.username}")
        print(f"Email: {user.email}")
        print(f"Name: {user.first_name} {user.last_name}")
        print(f"Superuser: {'Yes' if user.is_superuser else 'No'}")
        print("-" * 40)

def main():
    """Main setup function."""
    print("🚀 Setting up Gismap GIS Editor Authentication...")
    print("=" * 50)
    
    # Run migrations
    print("\n📦 Running database migrations...")
    call_command('migrate')
    print("✅ Migrations completed!")
    
    # Create superuser
    print("\n👤 Setting up superuser...")
    create_superuser()
    
    # Create demo user
    print("\n👤 Setting up demo user...")
    create_demo_user()
    
    # Show credentials
    show_credentials()
    
    print("\n🎉 Authentication setup completed!")
    print("\n📋 Next steps:")
    print("1. Start the Django server: python manage.py runserver")
    print("2. Start the frontend: cd ../frontend && npm run dev")
    print("3. Visit http://localhost:3000 to access the application")
    print("4. Use the credentials above to login")

if __name__ == "__main__":
    main()
