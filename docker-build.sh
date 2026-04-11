#!/bin/bash
# ============================================================================
# School Verify - Docker Build & Deployment Helper Script
# ============================================================================
# This script simplifies building and deploying the School Verify application
# Usage: ./docker-build.sh [build|run|stop|restart|logs|clean|help]

set -e

# ============================================================================
# Configuration
# ============================================================================
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_NAME="school-verify"
IMAGE_NAME="${PROJECT_NAME}:latest"
CONTAINER_NAME="${PROJECT_NAME}-app"
MYSQL_CONTAINER_NAME="${PROJECT_NAME}-mysql"
NETWORK_NAME="${PROJECT_NAME}-network"

# Default environment
ENV_FILE="${SCRIPT_DIR}/.env"
DOCKERFILE="${SCRIPT_DIR}/Dockerfile.combined"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ============================================================================
# Utility Functions
# ============================================================================

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_separator() {
    echo "============================================================================"
}

print_header() {
    print_separator
    echo "$1"
    print_separator
}

# ============================================================================
# Build Functions
# ============================================================================

build_image() {
    print_header "Building Docker Image: ${IMAGE_NAME}"

    if [ ! -f "${DOCKERFILE}" ]; then
        log_error "Dockerfile not found at ${DOCKERFILE}"
        exit 1
    fi

    log_info "Building from: ${DOCKERFILE}"

    # Build the image
    docker build \
        -f "${DOCKERFILE}" \
        -t "${IMAGE_NAME}" \
        --progress=plain \
        "${SCRIPT_DIR}"

    if [ $? -eq 0 ]; then
        log_success "Docker image built successfully"
        log_info "Image: ${IMAGE_NAME}"
        docker images | grep "${PROJECT_NAME}"
    else
        log_error "Failed to build Docker image"
        exit 1
    fi
}

build_no_cache() {
    print_header "Building Docker Image (No Cache): ${IMAGE_NAME}"

    docker build \
        --no-cache \
        -f "${DOCKERFILE}" \
        -t "${IMAGE_NAME}" \
        --progress=plain \
        "${SCRIPT_DIR}"

    if [ $? -eq 0 ]; then
        log_success "Docker image built successfully (no cache)"
    else
        log_error "Failed to build Docker image"
        exit 1
    fi
}

# ============================================================================
# Run Functions
# ============================================================================

run_container() {
    print_header "Starting Docker Containers"

    # Check if container already running
    if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
        log_warning "Container ${CONTAINER_NAME} is already running"
        log_info "Stopping existing container..."
        docker stop "${CONTAINER_NAME}" || true
        docker rm "${CONTAINER_NAME}" || true
    fi

    # Create network if it doesn't exist
    if ! docker network ls --format '{{.Name}}' | grep -q "^${NETWORK_NAME}$"; then
        log_info "Creating network: ${NETWORK_NAME}"
        docker network create "${NETWORK_NAME}"
    fi

    # Load environment variables from .env file
    if [ -f "${ENV_FILE}" ]; then
        log_info "Loading environment from: ${ENV_FILE}"
        # Source the .env file (only export variables, comments starting with #)
        set -a
        source <(grep -E -v '^#' "${ENV_FILE}")
        set +a
    else
        log_warning ".env file not found, using defaults"
    fi

    log_info "Starting MySQL container..."
    docker run -d \
        --name "${MYSQL_CONTAINER_NAME}" \
        --network "${NETWORK_NAME}" \
        -e MYSQL_ROOT_PASSWORD="${DB_PASSWORD:-Venus@18}" \
        -e MYSQL_DATABASE="${DB_NAME:-schools_verify_dev}" \
        -p 127.0.0.1:3306:3306 \
        -v mysql-data:/var/lib/mysql \
        mysql:8.0 || true

    sleep 5
    log_success "MySQL container started"

    log_info "Starting application container..."
    docker run -d \
        --name "${CONTAINER_NAME}" \
        --network "${NETWORK_NAME}" \
        -p 8084:8084 \
        -p 8085:8085 \
        -e DB_HOST=school-verify-mysql \
        -e DB_PORT="${DB_PORT:-3306}" \
        -e DB_NAME="${DB_NAME:-schools_verify_dev}" \
        -e DB_USER="${DB_USER:-root}" \
        -e DB_PASSWORD="${DB_PASSWORD:-Venus@18}" \
        -e BACKEND_HOST=localhost \
        -e BACKEND_PORT=8084 \
        -e BACKEND_SCHEME=http \
        -e JAVA_OPTS="${JAVA_OPTS:--Xmx1g -Xms512m}" \
        "${IMAGE_NAME}"

    log_success "Application container started"

    log_info "Waiting for services to start..."
    sleep 10

    print_header "Container Status"
    docker ps --filter "name=${PROJECT_NAME}" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

    print_header "Access Points"
    echo -e "  ${GREEN}Frontend:${NC}        http://localhost:8085"
    echo -e "  ${GREEN}API (via Proxy):${NC}  http://localhost:8085/api/schools"
    echo -e "  ${GREEN}Backend (Direct):${NC} http://localhost:8084/api/schools"
}

# ============================================================================
# Control Functions
# ============================================================================

stop_containers() {
    print_header "Stopping Containers"

    log_info "Stopping application container..."
    docker stop "${CONTAINER_NAME}" || true

    log_info "Stopping MySQL container..."
    docker stop "${MYSQL_CONTAINER_NAME}" || true

    log_success "Containers stopped"
}

remove_containers() {
    print_header "Removing Containers & Network"

    log_info "Removing application container..."
    docker rm -f "${CONTAINER_NAME}" || true

    log_info "Removing MySQL container..."
    docker rm -f "${MYSQL_CONTAINER_NAME}" || true

    log_info "Removing network..."
    docker network rm "${NETWORK_NAME}" || true

    log_success "Containers and network removed"
}

restart_containers() {
    print_header "Restarting Containers"

    log_info "Stopping containers..."
    docker stop "${CONTAINER_NAME}" "${MYSQL_CONTAINER_NAME}" || true

    log_info "Starting containers..."
    sleep 2
    docker start "${MYSQL_CONTAINER_NAME}" || true
    sleep 3
    docker start "${CONTAINER_NAME}" || true

    log_success "Containers restarted"
}

# ============================================================================
# Monitoring Functions
# ============================================================================

view_logs() {
    local service=${1:-}

    print_header "Container Logs"

    if [ -z "${service}" ] || [ "${service}" == "app" ]; then
        log_info "Application logs:"
        docker logs -f "${CONTAINER_NAME}" || true
    elif [ "${service}" == "mysql" ]; then
        log_info "MySQL logs:"
        docker logs -f "${MYSQL_CONTAINER_NAME}" || true
    elif [ "${service}" == "supervisord" ]; then
        log_info "Supervisord logs:"
        docker exec "${CONTAINER_NAME}" tail -f /var/log/supervisor/supervisord.log || true
    elif [ "${service}" == "springboot" ]; then
        log_info "Spring Boot logs:"
        docker exec "${CONTAINER_NAME}" tail -f /var/log/supervisor/springboot.log || true
    elif [ "${service}" == "nginx" ]; then
        log_info "Nginx logs:"
        docker exec "${CONTAINER_NAME}" tail -f /var/log/nginx/access.log || true
    else
        log_warning "Unknown service: ${service}"
        echo "Available: app, mysql, supervisord, springboot, nginx"
    fi
}

# ============================================================================
# Cleanup Functions
# ============================================================================

clean_images() {
    print_header "Cleaning Docker Resources"

    log_info "Removing containers..."
    remove_containers

    log_info "Removing image..."
    docker rmi -f "${IMAGE_NAME}" || true

    log_info "Removing orphaned volumes..."
    docker volume prune -f || true

    log_success "Cleanup completed"
}

# ============================================================================
# Health Check
# ============================================================================

health_check() {
    print_header "Health Check"

    log_info "Checking application container..."
    if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
        log_success "Application container is running"

        log_info "Checking frontend..."
        if curl -s -f http://localhost:8085/health > /dev/null 2>&1; then
            log_success "Frontend is responding"
        else
            log_error "Frontend is not responding"
        fi

        log_info "Checking backend..."
        if docker exec "${CONTAINER_NAME}" nc -z localhost 8084 > /dev/null 2>&1; then
            log_success "Backend is responding"
        else
            log_error "Backend is not responding"
        fi

        log_info "Service status:"
        docker exec "${CONTAINER_NAME}" supervisorctl status
    else
        log_error "Application container is not running"
    fi
}

# ============================================================================
# Help
# ============================================================================

show_help() {
    cat << EOF
${BLUE}School Verify - Docker Build & Deployment Script${NC}

${YELLOW}Usage:${NC}
    ./docker-build.sh [COMMAND] [OPTIONS]

${YELLOW}Commands:${NC}
    build              Build Docker image
    build-nc           Build Docker image (no cache)
    run                Build and run containers
    stop               Stop running containers
    restart            Restart containers
    logs [SERVICE]     View container logs
    logs-springboot    View Spring Boot logs
    logs-nginx         View Nginx logs
    logs-mysql         View MySQL logs
    ps                 Show running containers
    clean              Stop and remove all containers/images/volumes
    health             Run health checks
    help               Show this help message

${YELLOW}Examples:${NC}
    ./docker-build.sh build                 # Just build the image
    ./docker-build.sh run                   # Build and run
    ./docker-build.sh logs                  # View all logs
    ./docker-build.sh logs springboot       # View Spring Boot logs
    ./docker-build.sh health                # Check health
    ./docker-build.sh clean                 # Clean everything

${YELLOW}Environment:${NC}
    Create or modify .env file for custom configuration
    See .env.example for available options

${YELLOW}Access Points:${NC}
    Frontend:    http://localhost:8085
    API Proxy:   http://localhost:8085/api/schools
    Backend:     http://localhost:8084/api/schools
    MySQL:       localhost:3306

EOF
}

# ============================================================================
# Main Script
# ============================================================================

main() {
    local command=${1:-help}

    case "${command}" in
        build)
            build_image
            ;;
        build-nc|build-no-cache)
            build_no_cache
            ;;
        run)
            build_image
            run_container
            ;;
        stop)
            stop_containers
            ;;
        restart)
            restart_containers
            ;;
        remove|rm)
            remove_containers
            ;;
        logs)
            view_logs "$2"
            ;;
        logs-springboot|logs-spring)
            view_logs "springboot"
            ;;
        logs-nginx)
            view_logs "nginx"
            ;;
        logs-mysql)
            view_logs "mysql"
            ;;
        ps|status)
            print_header "Container Status"
            docker ps --filter "name=${PROJECT_NAME}" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
            ;;
        health|healthcheck)
            health_check
            ;;
        clean)
            remove_containers
            clean_images
            ;;
        help)
            show_help
            ;;
        *)
            log_error "Unknown command: ${command}"
            show_help
            exit 1
            ;;
    esac
}

# Run main function
main "$@"

