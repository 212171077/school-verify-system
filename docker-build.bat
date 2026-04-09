@echo off
REM ============================================================================
REM School Verify - Docker Build & Deployment Helper Script (Windows)
REM ============================================================================
REM This script simplifies building and deploying the School Verify application
REM Usage: docker-build.bat [build|run|stop|restart|logs|clean|help]

setlocal enabledelayedexpansion

REM ============================================================================
REM Configuration
REM ============================================================================
set "PROJECT_NAME=school-verify"
set "IMAGE_NAME=%PROJECT_NAME%:latest"
set "CONTAINER_NAME=%PROJECT_NAME%-app"
set "MYSQL_CONTAINER_NAME=%PROJECT_NAME%-mysql"
set "NETWORK_NAME=%PROJECT_NAME%-network"

set "ENV_FILE=.env"
set "DOCKERFILE=Dockerfile.combined"

REM ============================================================================
REM Utility Functions
REM ============================================================================

:log_info
echo [INFO] %~1
exit /b

:log_success
echo [*] %~1
exit /b

:log_warning
echo [WARNING] %~1
exit /b

:log_error
echo [ERROR] %~1
exit /b

:print_separator
echo ============================================================================
exit /b

:print_header
call :print_separator
echo %~1
call :print_separator
exit /b

REM ============================================================================
REM Build Functions
REM ============================================================================

:build_image
call :print_header "Building Docker Image: %IMAGE_NAME%"

if not exist "%DOCKERFILE%" (
    call :log_error "Dockerfile not found: %DOCKERFILE%"
    exit /b 1
)

call :log_info "Building from: %DOCKERFILE%"

docker build ^
    -f "%DOCKERFILE%" ^
    -t "%IMAGE_NAME%" ^
    .

if errorlevel 1 (
    call :log_error "Failed to build Docker image"
    exit /b 1
)

call :log_success "Docker image built successfully"
call :log_info "Image: %IMAGE_NAME%"
docker images | findstr "%PROJECT_NAME%"
exit /b

:build_no_cache
call :print_header "Building Docker Image (No Cache): %IMAGE_NAME%"

docker build ^
    --no-cache ^
    -f "%DOCKERFILE%" ^
    -t "%IMAGE_NAME%" ^
    .

if errorlevel 1 (
    call :log_error "Failed to build Docker image"
    exit /b 1
)

call :log_success "Docker image built successfully (no cache)"
exit /b

REM ============================================================================
REM Run Functions
REM ============================================================================

:run_container
call :print_header "Starting Docker Containers"

REM Check if container already running
docker ps --format "{{.Names}}" | findstr /C:"%CONTAINER_NAME%" >nul
if !errorlevel! equ 0 (
    call :log_warning "Container %CONTAINER_NAME% is already running"
    call :log_info "Stopping existing container..."
    docker stop "%CONTAINER_NAME%" 2>nul
    docker rm "%CONTAINER_NAME%" 2>nul
)

REM Create network if it doesn't exist
docker network ls --format "{{.Name}}" | findstr /C:"%NETWORK_NAME%" >nul
if !errorlevel! neq 0 (
    call :log_info "Creating network: %NETWORK_NAME%"
    docker network create "%NETWORK_NAME%"
)

call :log_info "Starting MySQL container..."
docker run -d ^
    --name "%MYSQL_CONTAINER_NAME%" ^
    --network "%NETWORK_NAME%" ^
    -e MYSQL_ROOT_PASSWORD=Venus@18 ^
    -e MYSQL_DATABASE=schools_verify_dev ^
    -p 127.0.0.1:3306:3306 ^
    -v mysql-data:/var/lib/mysql ^
    mysql:8.0 2>nul

timeout /t 5 /nobreak
call :log_success "MySQL container started"

call :log_info "Starting application container..."
docker run -d ^
    --name "%CONTAINER_NAME%" ^
    --network "%NETWORK_NAME%" ^
    -p 8084:8084 ^
    -p 8085:8085 ^
    -e DB_HOST=school-verify-mysql ^
    -e DB_PORT=3306 ^
    -e DB_NAME=schools_verify_dev ^
    -e DB_USER=root ^
    -e DB_PASSWORD=Venus@18 ^
    -e JAVA_OPTS="-Xmx1g -Xms512m" ^
    "%IMAGE_NAME%"

call :log_success "Application container started"

call :log_info "Waiting for services to start..."
timeout /t 10 /nobreak

call :print_header "Container Status"
docker ps --filter "name=%PROJECT_NAME%" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

call :print_header "Access Points"
echo.
echo   Frontend:        http://localhost:8085
echo   API ^(via Proxy^):  http://localhost:8085/api/schools
echo   Backend ^(Direct^): http://localhost:8084/api/schools
exit /b

REM ============================================================================
REM Control Functions
REM ============================================================================

:stop_containers
call :print_header "Stopping Containers"

call :log_info "Stopping application container..."
docker stop "%CONTAINER_NAME%" 2>nul

call :log_info "Stopping MySQL container..."
docker stop "%MYSQL_CONTAINER_NAME%" 2>nul

call :log_success "Containers stopped"
exit /b

:remove_containers
call :print_header "Removing Containers"

call :log_info "Removing application container..."
docker rm -f "%CONTAINER_NAME%" 2>nul

call :log_info "Removing MySQL container..."
docker rm -f "%MYSQL_CONTAINER_NAME%" 2>nul

call :log_info "Removing network..."
docker network rm "%NETWORK_NAME%" 2>nul

call :log_success "Containers and network removed"
exit /b

:restart_containers
call :print_header "Restarting Containers"

call :log_info "Stopping containers..."
docker stop "%CONTAINER_NAME%" "%MYSQL_CONTAINER_NAME%" 2>nul

call :log_info "Starting containers..."
timeout /t 2 /nobreak
docker start "%MYSQL_CONTAINER_NAME%" 2>nul
timeout /t 3 /nobreak
docker start "%CONTAINER_NAME%" 2>nul

call :log_success "Containers restarted"
exit /b

REM ============================================================================
REM Monitoring Functions
REM ============================================================================

:view_logs
call :print_header "Container Logs"

call :log_info "Application logs:"
docker logs -f "%CONTAINER_NAME%"
exit /b

:health_check
call :print_header "Health Check"

call :log_info "Checking application container..."
docker ps --format "{{.Names}}" | findstr /C:"%CONTAINER_NAME%" >nul
if !errorlevel! equ 0 (
    call :log_success "Application container is running"
    call :log_info "Service status:"
    docker exec "%CONTAINER_NAME%" supervisorctl status
) else (
    call :log_error "Application container is not running"
)
exit /b

REM ============================================================================
REM Clean
REM ============================================================================

:clean_all
call :print_header "Cleaning Docker Resources"

call :log_info "Removing containers..."
call :remove_containers

call :log_info "Removing image..."
docker rmi -f "%IMAGE_NAME%" 2>nul

call :log_info "Removing orphaned volumes..."
docker volume prune -f 2>nul

call :log_success "Cleanup completed"
exit /b

REM ============================================================================
REM Help
REM ============================================================================

:show_help
echo.
echo School Verify - Docker Build ^& Deployment Script (Windows)
echo.
echo Usage:
echo     docker-build.bat [COMMAND]
echo.
echo Commands:
echo     build              Build Docker image
echo     build-nc           Build Docker image (no cache)
echo     run                Build and run containers
echo     stop               Stop running containers
echo     restart            Restart containers
echo     logs               View container logs
echo     ps                 Show running containers
echo     clean              Stop and remove all containers/images/volumes
echo     health             Run health checks
echo     help               Show this help message
echo.
echo Access Points:
echo     Frontend:    http://localhost:8085
echo     API Proxy:   http://localhost:8085/api/schools
echo     Backend:     http://localhost:8084/api/schools
echo.
exit /b

REM ============================================================================
REM Main
REM ============================================================================

:main
set "command=%~1"

if "%command%"=="" (
    set "command=help"
)

if "%command%"=="build" (
    call :build_image
) else if "%command%"=="build-nc" (
    call :build_no_cache
) else if "%command%"=="build-no-cache" (
    call :build_no_cache
) else if "%command%"=="run" (
    call :build_image
    call :run_container
) else if "%command%"=="stop" (
    call :stop_containers
) else if "%command%"=="restart" (
    call :restart_containers
) else if "%command%"=="remove" (
    call :remove_containers
) else if "%command%"=="logs" (
    call :view_logs
) else if "%command%"=="ps" (
    call :print_header "Container Status"
    docker ps --filter "name=%PROJECT_NAME%" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
) else if "%command%"=="health" (
    call :health_check
) else if "%command%"=="clean" (
    call :clean_all
) else if "%command%"=="help" (
    call :show_help
) else (
    echo Unknown command: %command%
    call :show_help
    exit /b 1
)

exit /b 0

