#!/bin/bash

# Parking Lot Management System - Quick Start Script
# This script helps you set up and run the application quickly

echo "🚀 Parking Lot Management System - Quick Start"
echo "=============================================="
echo ""

# Check if MongoDB is running
echo "📊 Checking MongoDB..."
if ! pgrep -x "mongod" > /dev/null; then
    echo "❌ MongoDB is not running!"
    echo "Please start MongoDB first:"
    echo "  - Mac: brew services start mongodb-community"
    echo "  - Linux: sudo systemctl start mongod"
    echo "  - Windows: Start MongoDB service from Services"
    exit 1
fi
echo "✅ MongoDB is running"
echo ""

# Check if virtual environment exists
if [ ! -d "backend/venv" ]; then
    echo "📦 Creating Python virtual environment..."
    cd backend
    python3 -m venv venv
    cd ..
    echo "✅ Virtual environment created"
else
    echo "✅ Virtual environment exists"
fi
echo ""

# Check if backend dependencies are installed
if [ ! -f "backend/venv/bin/uvicorn" ] && [ ! -f "backend/venv/Scripts/uvicorn.exe" ]; then
    echo "📦 Installing backend dependencies..."
    cd backend
    source venv/bin/activate 2>/dev/null || venv\\Scripts\\activate
    pip install -r requirements.txt
    cd ..
    echo "✅ Backend dependencies installed"
else
    echo "✅ Backend dependencies installed"
fi
echo ""

# Check if frontend dependencies are installed
if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend
    yarn install
    cd ..
    echo "✅ Frontend dependencies installed"
else
    echo "✅ Frontend dependencies installed"
fi
echo ""

# Check if .env files exist
if [ ! -f "backend/.env" ]; then
    echo "⚙️  Creating backend .env file..."
    cp backend/.env.example backend/.env
    echo "✅ Backend .env created (please edit if needed)"
else
    echo "✅ Backend .env exists"
fi

if [ ! -f "frontend/.env" ]; then
    echo "⚙️  Creating frontend .env file..."
    cp frontend/.env.example frontend/.env
    echo "✅ Frontend .env created (please edit if needed)"
else
    echo "✅ Frontend .env exists"
fi
echo ""

# Ask if user wants to seed database
echo "🌱 Do you want to seed the database with sample data? (y/n)"
read -r seed_choice
if [ "$seed_choice" = "y" ] || [ "$seed_choice" = "Y" ]; then
    echo "🌱 Seeding database..."
    cd backend
    source venv/bin/activate 2>/dev/null || venv\\Scripts\\activate
    python seed_data.py
    cd ..
    echo ""
fi

echo "✅ Setup complete!"
echo ""
echo "🚀 Starting application..."
echo ""
echo "Opening 2 terminal windows:"
echo "  1. Backend (http://localhost:8001)"
echo "  2. Frontend (http://localhost:3000)"
echo ""
echo "Press Ctrl+C in each terminal to stop the servers"
echo ""

# Start backend in new terminal
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    osascript -e 'tell app "Terminal" to do script "cd '"$(pwd)"'/backend && source venv/bin/activate && uvicorn server:app --host 0.0.0.0 --port 8001 --reload"'
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    gnome-terminal -- bash -c "cd $(pwd)/backend && source venv/bin/activate && uvicorn server:app --host 0.0.0.0 --port 8001 --reload; exec bash"
else
    echo "⚠️  Please manually start backend:"
    echo "   cd backend"
    echo "   source venv/bin/activate  # or venv\\Scripts\\activate on Windows"
    echo "   uvicorn server:app --host 0.0.0.0 --port 8001 --reload"
fi

sleep 2

# Start frontend in new terminal
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    osascript -e 'tell app "Terminal" to do script "cd '"$(pwd)"'/frontend && yarn start"'
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    gnome-terminal -- bash -c "cd $(pwd)/frontend && yarn start; exec bash"
else
    echo "⚠️  Please manually start frontend:"
    echo "   cd frontend"
    echo "   yarn start"
fi

echo ""
echo "✅ Application starting!"
echo ""
echo "📱 Access the application at: http://localhost:3000"
echo "📚 API Documentation at: http://localhost:8001/docs"
echo ""
echo "🔐 Login with: admin@college.edu (OTP will be shown on screen)"
