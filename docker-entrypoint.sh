#!/bin/sh
# ============================================================================
# Docker Entrypoint Script - Initializes Environment and Starts Services
# ============================================================================
# This script prepares the environment and delegates to supervisord to manage
# both the Spring Boot backend and Nginx frontend services.

set -e

# ============================================================================
# 1. Log Startup Information
# ============================================================================
echo "=========================================="
echo "Starting School Verify Application"
echo "=========================================="
echo "Backend:  Spring Boot on internal port 8080"
echo "Web App:  Angular + Nginx HTTPS on port 8085"
echo "Mobile API: Nginx HTTPS proxy on port 8084"
echo "=========================================="

# ============================================================================
# 2. Set Default Environment Variables
# ============================================================================
# Database Configuration (with defaults)
export DB_HOST=${DB_HOST:-localhost}
export DB_PORT=${DB_PORT:-3306}
export DB_NAME=${DB_NAME:-schools_verify}
export DB_USER=${DB_USER:-root}
export DB_PASSWORD=${DB_PASSWORD:-Venus@18}

# Backend Configuration
export BACKEND_HOST=${BACKEND_HOST:-localhost}
export BACKEND_PORT=${BACKEND_PORT:-8080}
export BACKEND_SCHEME=${BACKEND_SCHEME:-http}

# Java Options
export JAVA_OPTS=${JAVA_OPTS:--Xmx512m -Xms256m}

# ============================================================================
# 3. Log Environment Configuration
# ============================================================================
echo ""
echo "Environment Configuration:"
echo "  Database Host: $DB_HOST"
echo "  Database Port: $DB_PORT"
echo "  Database Name: $DB_NAME"
echo "  Database User: $DB_USER"
echo "  Java Options: $JAVA_OPTS"
echo ""

# ============================================================================
# 4. Wait for Backend Service to Be Ready (optional)
# ============================================================================
# This waits for the Spring Boot application to start and become healthy
wait_for_backend() {
    echo "Waiting for backend service to be ready..."
    max_attempts=60
    attempt=1

    while [ $attempt -le $max_attempts ]; do
        if nc -z localhost 8080 2>/dev/null; then
            echo "✓ Backend service is ready!"
            return 0
        fi
        echo "  Attempt $attempt/$max_attempts: Backend not ready yet..."
        sleep 1
        attempt=$((attempt + 1))
    done

    echo "⚠ Warning: Backend service did not respond within timeout"
    return 1
}

# Note: Comment out the line below if you want the startup script to fail if backend doesn't start
# wait_for_backend || true

# ============================================================================
# 5. Create Log Directories
# ============================================================================
mkdir -p /var/log/supervisor
mkdir -p /var/log/nginx
mkdir -p /var/cache/nginx
mkdir -p /run/nginx

# ============================================================================
# 6. Change Ownership of Log Files
# ============================================================================
touch /var/log/nginx/access.log /var/log/nginx/error.log
chmod 644 /var/log/nginx/access.log /var/log/nginx/error.log

# ============================================================================
# 7. Start Supervisord (runs both Spring Boot and Nginx)
# ============================================================================
echo ""
echo "Starting supervisord - managing all services..."
echo "=========================================="
echo ""

exec supervisord -c /etc/supervisord.conf

