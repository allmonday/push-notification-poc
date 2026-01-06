#!/bin/bash

# Start script for Push Notification POC
# This script starts both backend and frontend services

echo "Starting Push Notification POC..."
echo "================================"

# Function to cleanup background processes
cleanup() {
    echo ""
    echo "Shutting down services..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Trap SIGINT and SIGTERM
trap cleanup SIGINT SIGTERM

# Check if required directories exist
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo "Error: Project directories not found!"
    echo "Make sure you're in the project root directory."
    exit 1
fi

# Start Backend
echo "Starting FastAPI backend..."
cd backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate

# Check if requirements are installed
if [ ! -f "venv/.installed" ]; then
    echo "Installing Python dependencies..."
    pip install -r requirements.txt
    touch venv/.installed
fi

# Start FastAPI server in background
python main.py &
BACKEND_PID=$!

cd ..

# Wait a moment for backend to start
sleep 2

# Start Frontend
echo "Starting Quasar frontend..."
cd frontend

# Load nvm and switch to correct Node version
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Check .nvmrc for Node version
if [ -f "../.nvmrc" ]; then
    NODE_VERSION=$(cat ../.nvmrc)
    echo "Switching to Node v$NODE_VERSION..."
    nvm use $NODE_VERSION
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing Node.js dependencies..."
    npm install
fi

# Start Quasar dev server in background
npm run dev &
FRONTEND_PID=$!

cd ..

echo ""
echo "================================"
echo "✓ Services started successfully!"
echo ""
echo "Backend:  http://localhost:8000"
echo "Frontend: http://localhost:8080"
echo ""
echo "Press Ctrl+C to stop all services"
echo "================================"
echo ""

# Wait for any background process to exit
wait
