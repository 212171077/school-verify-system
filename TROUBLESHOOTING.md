# Docker Troubleshooting & FAQ

## Table of Contents

1. [Build Issues](#build-issues)
2. [Runtime Issues](#runtime-issues)
3. [Network Issues](#network-issues)
4. [Database Issues](#database-issues)
5. [Performance Issues](#performance-issues)
6. [Logging & Debugging](#logging--debugging)
7. [Common Error Messages](#common-error-messages)
8. [FAQ](#faq)

---

## Build Issues

### Issue: "Docker build fails with permission denied"

**Solution:**
```bash
# Check Docker daemon is running
docker --version

# On Linux, ensure user is in docker group
sudo usermod -aG docker $USER

# Apply group changes
newgrp docker

# Test Docker access
docker run hello-world
```

### Issue: "Dockerfile not found"

**Solution:**
```bash
# Ensure you're in the correct directory
pwd
# Should output: /home/christoph/Documents/Development/school-verify-system

# Check file exists
ls -la Dockerfile.combined

# Use correct path if needed
docker build -f ./Dockerfile.combined -t school-verify-front-and-backend:latest .
```

### Issue: Build fails with "npm: not found"

**Reason:** Node.js is not installed on your system (but it's in the Docker container)

**Solution:** This is normal! Node.js runs inside the Docker container, not on your host. The build should work. If it fails:

```bash
# Rebuild without cache
docker build --no-cache -f Dockerfile.combined -t school-verify-front-and-backend:latest .

# Check Docker has enough resources
docker info | grep -i memory
```

### Issue: Build fails with Maven errors

**Solution:**
```bash
# Check Maven cache
ls -la ~/.m2/repository

# Clear and rebuild
docker build --no-cache -f Dockerfile.combined -t school-verify-front-and-backend:latest .

# Check for POM.xml errors
cat schools-verify-service/pom.xml | head -20
```

### Issue: "Out of disk space" during build

**Solution:**
```bash
# Free up Docker resources
docker system prune -a

# Remove old images
docker image prune -a

# Check disk space
df -h

# If still low, clean up system
sudo apt-get clean  # On Linux
rm -rf ~/Library/Containers/com.docker.*  # On Mac
```

---

## Runtime Issues

### Issue: Container exits immediately after starting

**Diagnosis:**
```bash
# Check logs
docker logs school-verify-app

# Look for specific errors
docker logs school-verify-app 2>&1 | grep -i error
```

**Common causes and solutions:**

1. **Database connection failed**
   ```bash
   # Check MySQL is running
   docker ps | grep mysql

   # Verify connection
   docker exec school-verify-mysql mysql -h localhost -u root -pVenus@18 -e "SELECT 1"

   # Check network connectivity
   docker exec school-verify-app nc -zv school-verify-mysql 3306
   ```

2. **Port already in use**
   ```bash
   # Find process using port
   lsof -i :8085  # Mac/Linux
   netstat -ano | findstr :8085  # Windows

    # Kill process or use different port
    docker run -p 9085:8085 school-verify-front-and-backend:latest
   ```

3. **Out of memory**
   ```bash
    # Increase memory allocation
    docker run -m 2g school-verify-front-and-backend:latest

    # Or adjust Java options
    docker run -e JAVA_OPTS="-Xmx512m -Xms256m" school-verify-front-and-backend:latest
   ```

### Issue: Services not starting in container

**Diagnosis:**
```bash
# Check supervisor status
docker exec school-verify-app supervisorctl status

# Expected output:
# nginx                            RUNNING   pid 10, uptime 0:05:00
# springboot                       RUNNING   pid 11, uptime 0:04:55

# If not running:
docker exec school-verify-app supervisorctl start springboot
docker exec school-verify-app supervisorctl start nginx
```

**Solution:**
```bash
# View supervisor logs
docker exec school-verify-app tail -50 /var/log/supervisor/supervisord.log

# Restart supervisord
docker exec school-verify-app supervisorctl reread
docker exec school-verify-app supervisorctl update
docker exec school-verify-app supervisorctl restart all
```

### Issue: Container memory usage keeps increasing

**Solution:**
```bash
# Check memory usage
docker stats school-verify-app

# Restart container
docker restart school-verify-app

# Adjust JVM heap settings
docker run -e JAVA_OPTS="-Xmx1g -Xms512m" school-verify-front-and-backend:latest

# Add memory limit
docker run -m 2g --memory-swap 2g school-verify-front-and-backend:latest
```

---

## Network Issues

### Issue: "Cannot reach backend from frontend" or "Connection refused"

**Diagnosis:**
```bash
# Test network connectivity
docker exec school-verify-app curl -v http://localhost:8084/api/schools

# Check backend is listening
docker exec school-verify-app ss -tlnp | grep 8084

# Test from frontend perspective
docker exec school-verify-app curl -v http://nginx:8085
```

**Solution:**
```bash
# Check if services are on same network
docker network ls
docker network inspect school-verify-network

# If network issue, recreate it
docker network rm school-verify-network
docker network create school-verify-network

# Restart containers on correct network
docker stop school-verify-app
docker rm school-verify-app
docker run -d --network school-verify-network ...
```

### Issue: "Proxy connection refused" or "502 Bad Gateway"

**Diagnosis:**
```bash
# Check Nginx configuration
docker exec school-verify-app cat /etc/nginx/conf.d/default.conf

# Check Nginx logs
docker exec school-verify-app tail -50 /var/log/nginx/error.log

# Test upstream connectivity
docker exec school-verify-app curl -v http://localhost:8084
```

**Solution:**
```bash
# Verify backend is accessible
docker exec school-verify-app curl -v http://localhost:8084/health

# Check Nginx upstream configuration
docker exec school-verify-app grep -A 10 "upstream backend" /etc/nginx/conf.d/default.conf

# Restart Nginx
docker exec school-verify-app supervisorctl restart nginx
```

### Issue: DNS resolution issues

**Diagnosis:**
```bash
# Test DNS from container
docker exec school-verify-app nslookup school-verify-mysql
docker exec school-verify-app ping school-verify-mysql

# Check /etc/resolv.conf
docker exec school-verify-app cat /etc/resolv.conf
```

**Solution:**
```bash
# Use IP address instead of hostname
docker run -e DB_HOST=172.17.0.2 school-verify-front-and-backend:latest

# Or use --link (legacy)
docker run --link school-verify-mysql:mysql school-verify-front-and-backend:latest

# Recommended: Use Docker Compose which handles DNS automatically
docker-compose up -d
```

---

## Database Issues

### Issue: "Connection refused" to MySQL

**Diagnosis:**
```bash
# Check MySQL container is running
docker ps | grep mysql

# Check MySQL is listening
docker exec school-verify-mysql mysql -u root -pVenus@18 -e "SELECT 1"

# Check port mapping
docker ps --format "table {{.Names}}\t{{.Ports}}"
```

**Solution:**
```bash
# Ensure MySQL is running
docker start school-verify-mysql

# Check credentials
docker exec school-verify-mysql mysql -u root -pVenus@18 -e "SHOW DATABASES"

# Verify connectivity from app container
docker exec school-verify-app mysql -h school-verify-mysql -u root -pVenus@18 -e "SELECT 1"
```

### Issue: "Database does not exist" or "Table not found"

**Diagnosis:**
```bash
# Check database exists
docker exec school-verify-mysql mysql -u root -pVenus@18 -e "SHOW DATABASES"

# Check tables exist
docker exec school-verify-mysql mysql -u root -pVenus@18 schools_verify_dev -e "SHOW TABLES"
```

**Solution:**
```bash
# Create database if missing
docker exec school-verify-mysql mysql -u root -pVenus@18 -e "CREATE DATABASE schools_verify_dev"

# Initialize schema (if you have init SQL)
docker exec -i school-verify-mysql mysql -u root -pVenus@18 schools_verify_dev < init-db.sql

# Let Spring Boot create tables (check spring.jpa.hibernate.ddl-auto=update in application.properties)
```

### Issue: "Too many connections" error

**Solution:**
```bash
# Check current connections
docker exec school-verify-mysql mysql -u root -pVenus@18 -e "SHOW PROCESSLIST"

# Increase max connections
docker run -e MYSQL_MAX_CONNECTIONS=1000 mysql:8.0

# In docker-compose.yml:
# command: --max_connections=1000
```

---

## Performance Issues

### Issue: Application is slow or unresponsive

**Diagnosis:**
```bash
# Check container resource usage
docker stats school-verify-app

# Check system resources
free -h  # Memory
df -h    # Disk space
top      # CPU

# Check application logs for errors
docker exec school-verify-app tail -100 /var/log/supervisor/springboot.log
```

**Solution:**
```bash
# Increase memory allocation
docker run -m 2g -e JAVA_OPTS="-Xmx1g -Xms512m" school-verify-front-and-backend:latest

# Increase CPU allocation
docker run --cpus="2" school-verify-front-and-backend:latest

# Check for memory leaks
docker exec school-verify-app jps -l
docker exec school-verify-app jstat -gc -h10 <pid> 250

# Restart application
docker restart school-verify-app
```

### Issue: High disk I/O or slow database

**Diagnosis:**
```bash
# Monitor I/O
docker stats --no-stream school-verify-mysql

# Check database performance
docker exec school-verify-mysql mysqldumpslow slow.log
```

**Solution:**
```bash
# Add database indexes
docker exec school-verify-mysql mysql -u root -pVenus@18 schools_verify_dev -e \
  "ALTER TABLE your_table ADD INDEX idx_column (column_name)"

# Use persistent volume for better I/O
docker run -v mysql-data:/var/lib/mysql mysql:8.0

# Clean up unnecessary data
docker exec school-verify-mysql mysql -u root -pVenus@18 schools_verify_dev -e \
  "DELETE FROM logs WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)"
```

---

## Logging & Debugging

### View Application Logs

```bash
# Real-time logs from all services
docker-compose logs -f

# Logs from specific service
docker-compose logs -f school-verify

# Last 100 lines
docker-compose logs school-verify --tail 100

# Since specific time
docker-compose logs school-verify --since 10m

# Follow Spring Boot logs specifically
docker exec school-verify-app tail -f /var/log/supervisor/springboot.log

# Follow Nginx logs
docker exec school-verify-app tail -f /var/log/nginx/access.log

# View supervisor logs
docker exec school-verify-app tail -f /var/log/supervisor/supervisord.log
```

### Enable Debug Logging

```bash
# Modify application.properties
docker exec school-verify-app env | grep -i log

# Set debug level in docker run
docker run -e LOGGING_LEVEL_COM_SCHOOLS_VERIFY=DEBUG school-verify-front-and-backend:latest

# Or update application.properties and rebuild
```

### Access Container Shell

```bash
# Interactive shell
docker exec -it school-verify-app /bin/sh

# Execute command
docker exec school-verify-app curl http://localhost:8084/api/schools

# View environment variables
docker exec school-verify-app env | sort
```

### Inspect Container

```bash
# Full container details
docker inspect school-verify-app

# Pretty print JSON
docker inspect school-verify-app | jq .

# Get specific info
docker inspect -f '{{.State.Running}}' school-verify-app
docker inspect -f '{{.NetworkSettings.IPAddress}}' school-verify-app
```

---

## Common Error Messages

### Error: "Address already in use"

```
docker: Error response from daemon: Ports are not available:
listen tcp 0.0.0.0:8085: bind: address already in use
```

**Solution:**
```bash
# Find process using port
lsof -i :8085

# Kill process
kill -9 <PID>

    # Or use different port
    docker run -p 9085:8085 school-verify-front-and-backend:latest
```

### Error: "Cannot connect to Docker daemon"

```
Cannot connect to the Docker daemon at unix:///var/run/docker.sock.
Is the docker daemon running?
```

**Solution:**
```bash
# Start Docker daemon
sudo systemctl start docker  # Linux
open /Applications/Docker.app  # Mac
# Windows: Start Docker Desktop

# Test Docker
docker ps
```

### Error: "No space left on device"

```
docker build: Error response from daemon: write /var/lib/docker/tmp/xyz: no space left on device
```

**Solution:**
```bash
# Clean Docker resources
docker system prune -a

# Remove old images and volumes
docker image prune -a
docker volume prune

# Check disk space
df -h

# Clean system cache
sudo apt-get clean  # Linux
```

### Error: "File not found in container"

```
Docker exec: open /var/log/supervisor/springboot.log: No such file or directory
```

**Solution:**
```bash
# List files in container
docker exec school-verify-app ls -la /var/log/supervisor/

# Create missing file/directory
docker exec school-verify-app mkdir -p /var/log/supervisor

# Check if supervisor is running
docker exec school-verify-app supervisorctl status
```

### Error: "502 Bad Gateway"

```
curl: (52) Empty reply from server
nginx error: upstream timed out
```

**Solution:**
```bash
# Check backend is running
docker exec school-verify-app supervisorctl status springboot

# Verify port 8084 is listening
docker exec school-verify-app ss -tlnp | grep 8084

# Check Nginx upstream configuration
docker exec school-verify-app curl -v http://localhost:8084

# Restart Nginx
docker exec school-verify-app supervisorctl restart nginx
```

### Error: "Connection refused"

```
curl: (7) Failed to connect to localhost port 8085: Connection refused
```

**Solution:**
```bash
# Verify container is running
docker ps | grep school-verify

# Check port mapping
docker port school-verify-app

# Verify services inside container
docker exec school-verify-app supervisorctl status

# Restart container
docker restart school-verify-app

# Check for errors
docker logs school-verify-app
```

---

## FAQ

### Q: How do I update the code without rebuilding the entire image?

**A:** You need to rebuild the image since the code is baked into it:
```bash
# Make code changes locally
# Then rebuild
docker build -f Dockerfile.combined -t school-verify-front-and-backend:latest .

# Run the new image
docker run -d -p 8085:8085 school-verify-front-and-backend:latest
```

### Q: Can I use a different database host?

**A:** Yes, use environment variables:
```bash
    docker run -e DB_HOST=my-mysql-server -e DB_USER=appuser -e DB_PASSWORD=mypass school-verify-front-and-backend:latest
```

### Q: How do I run multiple instances?

**A:** Use different container names and port mappings:
```bash
docker run -d -p 8085:8085 --name app1 school-verify-front-and-backend:latest
docker run -d -p 9085:8085 --name app2 school-verify-front-and-backend:latest

# Use a load balancer (Nginx, HAProxy) to route traffic
```

### Q: How do I monitor the container?

**A:** Use Docker commands:
```bash
# Real-time stats
docker stats school-verify-app

# View logs
docker logs -f school-verify-app

# Check health
docker inspect --format='{{.State.Health.Status}}' school-verify-app

# Monitor with tools
# - cAdvisor
# - Prometheus
# - DataDog
```

### Q: Can I use this in production?

**A:** Yes, with these considerations:
- Use strong database passwords
- Enable HTTPS/SSL
- Set resource limits
- Enable health checks
- Use secrets management
- Set up monitoring
- Configure logging aggregation
- Use private networks
- Regular backups

### Q: How do I scale this application?

**A:** Use orchestration platforms:
```bash
# Docker Swarm
docker swarm init
docker service create --replicas 3 --publish 8085:8085 school-verify-front-and-backend:latest

# Kubernetes (recommended)
kubectl apply -f k8s-deployment.yaml
kubectl scale deployment school-verify --replicas=3
```

### Q: What if the image size is too large?

**A:** The current image is ~350-400MB, which is reasonable. To further optimize:
```bash
# Use distroless base image (experimental)
# FROM distroless/java:8

# Remove unnecessary packages in Dockerfile
# RUN apt-get remove -y gcc

# Compress artifacts
# UPX binary
```

### Q: How do I rollback to a previous image?

**A:** Keep version tags:
```bash
# Tag specific versions
docker build -t school-verify:v1.0.0 .
docker build -t school-verify:v1.1.0 .

# Run specific version
docker run -d -t school-verify:v1.0.0

# List all versions
docker images | grep school-verify
```

### Q: Can I run the backend and frontend in separate containers?

**A:** Yes, but this setup combines them for simplicity. To separate:
```bash
# Create separate Dockerfiles
# Dockerfile.backend (for Spring Boot only)
# Dockerfile.frontend (for Angular + Nginx only)

# Run separately
docker run -d -p 8084:8084 school-verify-backend:latest
docker run -d -p 8085:8085 school-verify-frontend:latest
```

### Q: How do I backup the database?

**A:**
```bash
# Backup MySQL data
docker exec school-verify-mysql mysqldump -u root -pVenus@18 schools_verify_dev > backup.sql

# Restore from backup
docker exec -i school-verify-mysql mysql -u root -pVenus@18 schools_verify_dev < backup.sql

# Or backup volume
docker run --rm -v mysql-data:/data -v $(pwd):/backup \
  alpine tar czf /backup/mysql-backup.tar.gz /data
```

### Q: How do I run tests inside the container?

**A:**
```bash
# For Angular tests
docker exec school-verify-app npm test

# For Spring Boot tests (if included)
docker exec school-verify-app mvn test

# Or mount test directories and run tools
```

---

## Still Having Issues?

1. **Check logs**: `docker logs school-verify-app`
2. **Check services**: `docker exec school-verify-app supervisorctl status`
3. **Check connectivity**: `docker exec school-verify-app curl http://localhost:8084`
4. **Check resources**: `docker stats school-verify-app`
5. **Rebuild**: `docker build --no-cache -f Dockerfile.combined -t school-verify-front-and-backend:latest .`

For detailed information, refer to:
- [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Comprehensive guide
- [QUICK_START.md](./QUICK_START.md) - Quick reference
- [Docker Documentation](https://docs.docker.com/)

---

**Last Updated**: April 9, 2026

