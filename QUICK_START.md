# Quick Start Guide - School Verify Docker Setup

## Prerequisites

- Docker installed (version 20.10 or higher)
- Docker Compose installed (version 1.29 or higher)
- Both source projects (`schools-verify-service` and `schools-verify-webapp-ng`)

## Option 1: Using Docker Compose (Recommended - Easiest)

### Step 1: Build and Start Services

```bash
cd /home/christoph/Documents/Development/school-verify-system

# Start services (builds image on first run)
# NOTE: Use "docker compose" (no hyphen) - newer Docker Compose v2+
docker compose up -d

# View logs
docker compose logs -f
```

### Step 2: Verify Services Are Running

```bash
# Check all services
docker compose ps

# Check service status
docker compose top school-verify
```

### Step 3: Access the Application

- **Frontend**: http://localhost:8085
- **API (via proxy)**: http://localhost:8085/api/schools
- **Direct Backend**: http://localhost:8084/api/schools (optional)

### Step 4: Stop Services

```bash
# Stop all services
docker compose down

# Stop and remove volumes (WARNING: deletes database)
docker compose down -v
```

---

## Option 2: Using Docker CLI (Manual)

### Step 1: Build the Image

```bash
cd /home/christoph/Documents/Development/school-verify-system

docker build \
  -f Dockerfile.combined \
  -t school-verify-front-and-backend:latest \
  .
```

### Step 2: Create Docker Network

```bash
docker network create school-verify-network
```

### Step 3: Start MySQL Container

```bash
docker run -d \
  --name school-verify-mysql \
  --network school-verify-network \
  -e MYSQL_ROOT_PASSWORD=Venus@18 \
  -e MYSQL_DATABASE=schools_verify \
  -p 127.0.0.1:3306:3306 \
  -v mysql-data:/var/lib/mysql \
  mysql:8.0
```

### Step 4: Start Application Container

```bash
docker run -d \
  --name school-verify-app \
  --network school-verify-network \
  -p 8084:8084 \
  -p 8085:8085 \
  -e DB_HOST=school-verify-mysql \
  -e DB_PORT=3306 \
  -e DB_NAME=schools_verify \
  -e DB_USER=root \
  -e DB_PASSWORD=Venus@18 \
  -e JAVA_OPTS="-Xmx1g -Xms512m" \
  school-verify-front-and-backend:latest
```

### Step 5: View Logs

```bash
docker logs -f school-verify-app
```

### Step 6: Access the Application

- **Frontend**: http://localhost:8085
- **API**: http://localhost:8085/api/schools

### Step 7: Stop Containers

```bash
docker stop school-verify-app school-verify-mysql
docker rm school-verify-app school-verify-mysql
docker network rm school-verify-network
```

---

## Common Commands

### View Logs

```bash
# Docker Compose
docker compose logs school-verify

# Docker CLI
docker logs -f school-verify-app

# Follow real-time logs
docker logs -f --tail 100 school-verify-app
```

### Check Service Status

```bash
# Docker Compose
docker compose ps

# Docker CLI
docker ps | grep school-verify
```

### Access Container Shell

```bash
# Docker Compose
docker compose exec school-verify /bin/sh

# Docker CLI
docker exec -it school-verify-app /bin/sh
```

### View Service Details

```bash
# Docker Compose
docker compose exec school-verify supervisorctl status

# Docker CLI
docker exec school-verify-app supervisorctl status
```

### Restart Services

```bash
# Docker Compose - restart all
docker compose restart

# Docker Compose - restart specific service
docker compose restart school-verify

# Docker CLI
docker restart school-verify-app

# Restart specific process in container
docker exec school-verify-app supervisorctl restart springboot
docker exec school-verify-app supervisorctl restart nginx
```

---

## Testing the Application

### Test Frontend

```bash
curl http://localhost:8085
```

### Test API Proxy

```bash
curl http://localhost:8085/api/schools
```

### Test Backend Directly

```bash
curl http://localhost:8084/api/schools
```

### Test Health Endpoint

```bash
curl http://localhost:8085/health
```

### View Supervisor Status

```bash
docker exec school-verify-app supervisorctl status
```

Expected output:
```
nginx                            RUNNING   pid 10, uptime 0:05:00
springboot                       RUNNING   pid 11, uptime 0:04:55
```

---

## Environment Variables

Override these when starting the container:

| Variable | Default | Purpose |
|----------|---------|---------|
| `DB_HOST` | `mysql-service` | Database hostname |
| `DB_PORT` | `3306` | Database port |
| `DB_NAME` | `schools_verify` | Database name |
| `DB_USER` | `root` | Database username |
| `DB_PASSWORD` | `Venus@18` | Database password |
| `JAVA_OPTS` | `-Xmx1g -Xms512m` | JVM memory settings |

### Example: Custom Database Configuration

```bash
# Docker Compose
DB_PASSWORD=MySecurePassword docker compose up -d

# Docker CLI
docker run -d \
  -e DB_HOST=my-mysql-server \
  -e DB_USER=app_user \
  -e DB_PASSWORD=secure-password \
  -p 8085:8085 \
  school-verify-front-and-backend:latest
```

---

## Troubleshooting

### Container Won't Start

```bash
# Check logs
docker logs school-verify-app

# Check system resources
docker stats school-verify-app

# Rebuild without cache
docker build --no-cache -f Dockerfile.combined -t school-verify-front-and-backend:latest .
```

### Backend Not Responding

```bash
# Check Spring Boot status
docker exec school-verify-app supervisorctl status springboot

# View Spring Boot logs
docker exec school-verify-app tail -100 /var/log/supervisor/springboot.log

# Test connectivity
docker exec school-verify-app nc -zv localhost 8084
```

### Frontend Not Loading

```bash
# Check Nginx status
docker exec school-verify-app supervisorctl status nginx

# Check Nginx errors
docker exec school-verify-app tail -100 /var/log/nginx/error.log

# Test HTTP response
docker exec school-verify-app curl -v http://localhost:8085
```

### Database Connection Failed

```bash
# Check MySQL is running
docker ps | grep mysql

# Check database logs
docker logs school-verify-mysql

# Test connection
docker exec school-verify-mysql mysql -h localhost -u root -pVenus@18 -e "SELECT 1"
```

---

## Performance Tuning

### Increase Memory for Backend

```bash
# Docker Compose - set in docker-compose.yml
environment:
  JAVA_OPTS: "-Xmx4g -Xms2g"

# Docker CLI
docker run -e JAVA_OPTS="-Xmx4g -Xms2g" ...
```

### Limit Container Resources

```bash
# Docker Compose - already configured in docker-compose.yml
deploy:
  resources:
    limits:
      cpus: '4'
      memory: 4G

# Docker CLI
docker run \
  --memory="4g" \
  --cpus="4" \
  ...
```

### Enable Nginx Gzip Compression

Already enabled in the provided nginx.conf configuration.

---

## Next Steps

1. **Access the application**: http://localhost:8085
2. **Read full documentation**: See `DOCKER_SETUP.md`
3. **Configure for production**: Update security credentials
4. **Set up monitoring**: Add Prometheus/Grafana
5. **Enable SSL/TLS**: Configure certificates for HTTPS

---

## File Reference

- `Dockerfile.combined` - Multi-stage Docker build
- `nginx.conf` - Nginx configuration with API proxy
- `supervisord.conf` - Process manager configuration
- `docker-entrypoint.sh` - Container startup script
- `docker-compose.yml` - Docker Compose configuration
- `DOCKER_SETUP.md` - Comprehensive documentation

---

## Quick Cheat Sheet

```bash
# Build
docker compose build

# Run
docker compose up -d

# Logs
docker compose logs -f school-verify

# Status
docker compose ps

# Stop
docker compose down

# Shell access
docker compose exec school-verify /bin/sh

# Restart services
docker compose restart school-verify
```

---

## Support

For detailed information, see `DOCKER_SETUP.md` in the project root.

For issues:
1. Check logs: `docker compose logs school-verify`
2. Verify services: `docker compose ps`
3. Test connectivity: `docker compose exec school-verify /bin/sh`

---

# Stop running containers
sudo docker compose down

# Remove the old image
sudo docker rmi school-verify-front-and-backend:latest

# Rebuild WITHOUT cache (forces fresh build)
sudo docker build --no-cache -f Dockerfile.combined -t school-verify-front-and-backend:latest .

# Start containers
sudo docker compose up -d

sudo docker compose up -d --build


# View logs to verify startup
sudo docker compose logs -f


**Last Updated**: April 9, 2026

