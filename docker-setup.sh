#!/bin/bash

echo "🐳 Docker Setup for Test Case Generator"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

print_status "Docker and Docker Compose are installed"

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    print_warning ".env.local file not found. Creating from template..."
    cat > .env.local << EOF
# Gemini API Configuration
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here

# Optional: Jira Configuration
JIRA_URL=https://your-domain.atlassian.net
JIRA_USERNAME=your-email@company.com
JIRA_API_TOKEN=your_jira_api_token
JIRA_PROJECT_KEY=PROJ
EOF
    print_warning "Please update .env.local with your actual API keys before running the application"
fi

# Function to build and run
build_and_run() {
    local mode=$1
    local compose_file=$2
    
    echo ""
    echo "🔨 Building Docker image..."
    docker build -t test-case-generator .
    
    if [ $? -eq 0 ]; then
        print_status "Docker image built successfully"
    else
        print_error "Failed to build Docker image"
        exit 1
    fi
    
    echo ""
    echo "🚀 Starting application in $mode mode..."
    docker-compose -f $compose_file up -d
    
    if [ $? -eq 0 ]; then
        print_status "Application started successfully"
        echo ""
        echo "🌐 Application is available at:"
        echo "   http://localhost:3000"
        echo ""
        echo "📊 To view logs: docker-compose -f $compose_file logs -f"
        echo "🛑 To stop: docker-compose -f $compose_file down"
    else
        print_error "Failed to start application"
        exit 1
    fi
}

# Main menu
echo ""
echo "Choose deployment mode:"
echo "1) Production (optimized build)"
echo "2) Development (with hot reload)"
echo "3) Production with Nginx"
echo "4) Stop all containers"
echo "5) View logs"
echo "6) Clean up (remove containers and images)"

read -p "Enter your choice (1-6): " choice

case $choice in
    1)
        build_and_run "production" "docker-compose.yml"
        ;;
    2)
        echo "🔨 Building development Docker image..."
        docker build -f Dockerfile.dev -t test-case-generator:dev .
        
        if [ $? -eq 0 ]; then
            print_status "Development Docker image built successfully"
            echo "🚀 Starting development environment..."
            docker-compose -f docker-compose.dev.yml up -d
            
            if [ $? -eq 0 ]; then
                print_status "Development environment started successfully"
                echo ""
                echo "🌐 Application is available at:"
                echo "   http://localhost:3000"
                echo ""
                echo "📊 To view logs: docker-compose -f docker-compose.dev.yml logs -f"
                echo "🛑 To stop: docker-compose -f docker-compose.dev.yml down"
            else
                print_error "Failed to start development environment"
            fi
        else
            print_error "Failed to build development Docker image"
        fi
        ;;
    3)
        build_and_run "production with Nginx" "docker-compose.prod.yml"
        echo ""
        echo "🌐 Application is available at:"
        echo "   http://localhost (via Nginx)"
        echo "   http://localhost:3000 (direct access)"
        ;;
    4)
        echo "🛑 Stopping all containers..."
        docker-compose -f docker-compose.yml down
        docker-compose -f docker-compose.dev.yml down
        docker-compose -f docker-compose.prod.yml down
        print_status "All containers stopped"
        ;;
    5)
        echo "📊 Available compose files:"
        echo "1) docker-compose.yml (production)"
        echo "2) docker-compose.dev.yml (development)"
        echo "3) docker-compose.prod.yml (production with Nginx)"
        read -p "Choose compose file (1-3): " log_choice
        
        case $log_choice in
            1) docker-compose -f docker-compose.yml logs -f ;;
            2) docker-compose -f docker-compose.dev.yml logs -f ;;
            3) docker-compose -f docker-compose.prod.yml logs -f ;;
            *) print_error "Invalid choice" ;;
        esac
        ;;
    6)
        echo "🧹 Cleaning up Docker resources..."
        docker-compose -f docker-compose.yml down --rmi all --volumes --remove-orphans
        docker-compose -f docker-compose.dev.yml down --rmi all --volumes --remove-orphans
        docker-compose -f docker-compose.prod.yml down --rmi all --volumes --remove-orphans
        docker system prune -f
        print_status "Cleanup completed"
        ;;
    *)
        print_error "Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "🎉 Docker setup complete!"
echo ""
echo "📚 Useful commands:"
echo "   docker ps                    # View running containers"
echo "   docker images               # View Docker images"
echo "   docker logs <container_id>  # View container logs"
echo "   docker exec -it <container_id> sh  # Access container shell"
