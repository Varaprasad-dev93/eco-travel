#!/bin/bash

# EcoTravel Connect Setup Script
# This script sets up the complete EcoTravel Connect application

set -e  # Exit on any error

echo "🌱 EcoTravel Connect Setup Script"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_step() {
    echo -e "${BLUE}[STEP]${NC} $1"
}

# Check if Node.js is installed
check_node() {
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 16+ and try again."
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 16 ]; then
        print_error "Node.js version 16+ is required. Current version: $(node -v)"
        exit 1
    fi
    
    print_status "Node.js $(node -v) is installed ✓"
}

# Check if MongoDB connection is available
check_mongodb() {
    print_status "MongoDB connection will be verified during application startup ✓"
}

# Check if npm is installed
check_npm() {
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm and try again."
        exit 1
    fi
    
    print_status "npm $(npm -v) is installed ✓"
}

# Setup backend
setup_backend() {
    print_step "Setting up backend..."
    
    cd ecotravel-backend
    
    # Install dependencies
    print_status "Installing backend dependencies..."
    npm install
    
    # Copy environment file if it doesn't exist
    if [ ! -f .env ]; then
        print_status "Creating .env file from template..."
        cp .env.example .env
        print_warning "Please edit .env file with your database credentials before continuing!"
        print_warning "Press Enter when you've configured the .env file..."
        read -r
    fi
    
    # Run seeds
    print_status "Seeding MongoDB database with sample data..."
    npm run seed
    
    print_status "Backend setup complete! ✓"
    cd ..
}

# Setup frontend
setup_frontend() {
    print_step "Setting up frontend..."
    
    cd ecotravel-frontend
    
    # Install dependencies
    print_status "Installing frontend dependencies..."
    npm install
    
    print_status "Frontend setup complete! ✓"
    cd ..
}

# Create start scripts
create_start_scripts() {
    print_step "Creating start scripts..."
    
    # Create start-backend script
    cat > start-backend.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting EcoTravel Connect Backend..."
cd ecotravel-backend
npm run dev
EOF
    chmod +x start-backend.sh
    
    # Create start-frontend script
    cat > start-frontend.sh << 'EOF'
#!/bin/bash
echo "🎨 Starting EcoTravel Connect Frontend..."
cd ecotravel-frontend
npm run dev
EOF
    chmod +x start-frontend.sh
    
    # Create start-all script
    cat > start-all.sh << 'EOF'
#!/bin/bash
echo "🌱 Starting EcoTravel Connect (Full Stack)..."

# Function to handle cleanup
cleanup() {
    echo "Shutting down servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Start backend
echo "Starting backend server..."
cd ecotravel-backend
npm run dev &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend
echo "Starting frontend server..."
cd ecotravel-frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "🌱 EcoTravel Connect is running!"
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:5000"
echo "Health:   http://localhost:5000/health"
echo ""
echo "Press Ctrl+C to stop all servers"

# Wait for processes
wait $BACKEND_PID $FRONTEND_PID
EOF
    chmod +x start-all.sh
    
    print_status "Start scripts created! ✓"
}

# Main setup function
main() {
    echo ""
    print_step "Checking prerequisites..."
    
    check_node
    check_npm
    check_mongodb
    
    echo ""
    print_step "Prerequisites check complete! ✓"
    echo ""
    
    # Ask user what to setup
    echo "What would you like to setup?"
    echo "1) Full setup (backend + frontend)"
    echo "2) Backend only"
    echo "3) Frontend only"
    echo "4) Create start scripts only"
    echo ""
    read -p "Enter your choice (1-4): " choice
    
    case $choice in
        1)
            setup_backend
            setup_frontend
            create_start_scripts
            ;;
        2)
            setup_backend
            ;;
        3)
            setup_frontend
            ;;
        4)
            create_start_scripts
            ;;
        *)
            print_error "Invalid choice. Please run the script again."
            exit 1
            ;;
    esac
    
    echo ""
    print_status "Setup complete! 🎉"
    echo ""
    
    if [ "$choice" = "1" ] || [ "$choice" = "4" ]; then
        echo "You can now start the application using:"
        echo "  ./start-all.sh     - Start both frontend and backend"
        echo "  ./start-backend.sh - Start backend only"
        echo "  ./start-frontend.sh - Start frontend only"
        echo ""
    fi
    
    echo "For more information, see README.md"
    echo ""
    print_status "Happy eco-traveling! 🌍"
}

# Run main function
main "$@"
