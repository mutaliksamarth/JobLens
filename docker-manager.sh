#!/bin/bash

# CV Loop Docker Management Script

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored output
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if Docker is running
check_docker() {
    if ! docker info >/dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
}

# Function to get the correct docker compose command
get_docker_compose_cmd() {
    if command -v docker-compose >/dev/null 2>&1; then
        echo "docker-compose"
    elif docker compose version >/dev/null 2>&1; then
        echo "docker compose"
    else
        print_error "Neither 'docker-compose' nor 'docker compose' is available."
        print_error "Please install Docker Compose and try again."
        exit 1
    fi
}

# Function to display usage
usage() {
    echo "CV Loop Docker Management Script"
    echo ""
    echo "Usage: $0 [COMMAND] [OPTIONS]"
    echo ""
    echo "Commands:"
    echo "  start-prod     Start production services"
    echo "  start-dev      Start development services"
    echo "  stop           Stop all services"
    echo "  restart        Restart all services"
    echo "  logs           Show logs for all services"
    echo "  logs-backend   Show backend logs"
    echo "  logs-frontend  Show frontend logs"
    echo "  build          Build all services"
    echo "  clean          Clean up containers and images"
    echo "  status         Show service status"
    echo ""
    echo "Options:"
    echo "  -d, --detach   Run in background (for start commands)"
    echo "  -f, --follow   Follow logs (for log commands)"
    echo ""
    echo "Examples:"
    echo "  $0 start-prod -d    # Start production in background"
    echo "  $0 logs -f          # Follow logs"
    echo "  $0 clean            # Clean up everything"
}

# Function to start production services
start_prod() {
    print_info "Starting production services..."
    local detach=""
    if [[ "$1" == "-d" || "$1" == "--detach" ]]; then
        detach="-d"
    fi
    
    local compose_cmd=$(get_docker_compose_cmd)
    $compose_cmd up --build $detach
    
    if [[ -n "$detach" ]]; then
        print_success "Services started in background"
        print_info "Frontend: http://localhost:3000"
        print_info "Backend: http://localhost:8000"
        print_info "API Docs: http://localhost:8000/docs"
    fi
}

# Function to start development services
start_dev() {
    print_info "Starting development services..."
    local detach=""
    if [[ "$1" == "-d" || "$1" == "--detach" ]]; then
        detach="-d"
    fi
    
    local compose_cmd=$(get_docker_compose_cmd)
    $compose_cmd -f docker-compose.dev.yml up --build $detach
    
    if [[ -n "$detach" ]]; then
        print_success "Development services started in background"
        print_info "Frontend: http://localhost:3000 (with hot reload)"
        print_info "Backend: http://localhost:8000 (with auto-reload)"
        print_info "API Docs: http://localhost:8000/docs"
    fi
}

# Function to stop services
stop() {
    print_info "Stopping all services..."
    local compose_cmd=$(get_docker_compose_cmd)
    $compose_cmd down || true
    $compose_cmd -f docker-compose.dev.yml down || true
    print_success "All services stopped"
}

# Function to restart services
restart() {
    print_info "Restarting services..."
    stop
    start_prod
}

# Function to show logs
show_logs() {
    local follow=""
    if [[ "$1" == "-f" || "$1" == "--follow" ]]; then
        follow="-f"
    fi
    
    local compose_cmd=$(get_docker_compose_cmd)
    $compose_cmd logs $follow || $compose_cmd -f docker-compose.dev.yml logs $follow
}

# Function to show backend logs
show_backend_logs() {
    local follow=""
    if [[ "$1" == "-f" || "$1" == "--follow" ]]; then
        follow="-f"
    fi
    
    local compose_cmd=$(get_docker_compose_cmd)
    $compose_cmd logs $follow backend || $compose_cmd -f docker-compose.dev.yml logs $follow backend
}

# Function to show frontend logs
show_frontend_logs() {
    local follow=""
    if [[ "$1" == "-f" || "$1" == "--follow" ]]; then
        follow="-f"
    fi
    
    local compose_cmd=$(get_docker_compose_cmd)
    $compose_cmd logs $follow frontend || $compose_cmd -f docker-compose.dev.yml logs $follow frontend
}

# Function to build services
build() {
    print_info "Building all services..."
    local compose_cmd=$(get_docker_compose_cmd)
    $compose_cmd build --no-cache
    $compose_cmd -f docker-compose.dev.yml build --no-cache
    print_success "All services built successfully"
}

# Function to clean up
clean() {
    print_warning "This will remove all containers, images, and volumes related to this project."
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_info "Cleaning up..."
        
        local compose_cmd=$(get_docker_compose_cmd)
        
        # Stop all services
        stop
        
        # Remove containers
        $compose_cmd rm -f || true
        $compose_cmd -f docker-compose.dev.yml rm -f || true
        
        # Remove images
        docker rmi cvloop-backend cvloop-frontend || true
        docker rmi cvloop-backend-dev cvloop-frontend-dev || true
        
        # Clean up system
        docker system prune -f
        
        print_success "Cleanup completed"
    else
        print_info "Cleanup cancelled"
    fi
}

# Function to show status
status() {
    print_info "Service Status:"
    echo ""
    local compose_cmd=$(get_docker_compose_cmd)
    $compose_cmd ps || $compose_cmd -f docker-compose.dev.yml ps
}

# Main script logic
main() {
    check_docker
    
    case "${1:-}" in
        start-prod)
            start_prod "$2"
            ;;
        start-dev)
            start_dev "$2"
            ;;
        stop)
            stop
            ;;
        restart)
            restart
            ;;
        logs)
            show_logs "$2"
            ;;
        logs-backend)
            show_backend_logs "$2"
            ;;
        logs-frontend)
            show_frontend_logs "$2"
            ;;
        build)
            build
            ;;
        clean)
            clean
            ;;
        status)
            status
            ;;
        help|--help|-h)
            usage
            ;;
        "")
            print_error "No command specified"
            usage
            exit 1
            ;;
        *)
            print_error "Unknown command: $1"
            usage
            exit 1
            ;;
    esac
}

main "$@"
