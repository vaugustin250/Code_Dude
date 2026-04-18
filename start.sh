#!/bin/bash
# CodeBuddy - macOS/Linux Startup Script

echo ""
echo "================================================"
echo "     CodeBuddy - AI Powered Coding Assistant"
echo "================================================"
echo ""

show_menu() {
    echo ""
    echo "Select an option:"
    echo ""
    echo "1. Install dependencies (first time setup)"
    echo "2. Start backend (development)"
    echo "3. Start frontend (development)"
    echo "4. Start both (backend in new terminal)"
    echo "5. View documentation"
    echo "6. Exit"
    echo ""
    read -p "Enter your choice (1-6): " choice
}

install_deps() {
    echo ""
    echo "Installing backend dependencies..."
    cd backend
    npm install
    if [ $? -ne 0 ]; then
        echo "Failed to install backend. Check Node.js is installed."
        read -p "Press enter to continue..."
        cd ..
        return
    fi
    echo "Backend dependencies installed!"
    echo ""
    echo "Installing frontend dependencies..."
    cd ../frontend
    npm install
    if [ $? -ne 0 ]; then
        echo "Failed to install frontend."
        read -p "Press enter to continue..."
        cd ..
        return
    fi
    echo "Frontend dependencies installed!"
    echo ""
    echo "Setup complete! Configure .env files before running."
    echo "- backend/.env"
    echo "- frontend/.env"
    cd ..
    read -p "Press enter to continue..."
}

start_backend() {
    echo ""
    echo "Starting backend server..."
    echo "Make sure backend/.env is configured!"
    echo ""
    cd backend
    echo "Starting on http://localhost:5000"
    npm run dev
    cd ..
}

start_frontend() {
    echo ""
    echo "Starting frontend development server..."
    echo "Make sure frontend/.env is configured!"
    echo ""
    cd frontend
    echo "Starting on http://localhost:5173"
    npm run dev
    cd ..
}

start_both() {
    echo ""
    echo "Starting both servers..."
    echo "Backend will open in new terminal"
    echo "Make sure .env files are configured!"
    echo ""
    
    # Start backend in new terminal
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        open -a Terminal -t "CodeBuddy Backend" <<< "cd '$(pwd)'/backend && npm run dev"
    else
        # Linux
        gnome-terminal -- bash -c "cd '$(pwd)'/backend && npm run dev; exec bash"
    fi
    
    sleep 2
    cd frontend
    echo "Starting frontend on http://localhost:5173"
    npm run dev
    cd ..
}

view_docs() {
    echo ""
    echo "Opening documentation..."
    echo ""
    echo "Main docs: README.md"
    echo "Quick start: QUICKSTART.md"
    echo "API reference: API.md"
    echo "Development: DEVELOPMENT.md"
    echo "Deployment: DEPLOYMENT.md"
    echo ""
    read -p "Press enter to continue..."
}

while true; do
    show_menu
    
    case $choice in
        1) install_deps ;;
        2) start_backend ;;
        3) start_frontend ;;
        4) start_both ;;
        5) view_docs ;;
        6) 
            echo ""
            echo "Goodbye! Happy coding!"
            echo ""
            exit 0
            ;;
        *)
            echo "Invalid choice. Please try again."
            ;;
    esac
done
