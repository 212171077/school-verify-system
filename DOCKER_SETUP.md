# School Verify - Combined Docker Container Setup

## Overview

This solution containerizes both the Spring Boot backend and Angular frontend into a **single Docker image** for easy deployment. Both applications run simultaneously in one container:

- **Backend (Spring Boot)**: Runs on port `8084`
- **Frontend (Angular + Nginx)**: Runs on port `8085`
- **Process Manager**: Supervisord manages both services
- **API Proxy**: Nginx proxies `/api/*` requests to Spring Boot

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│              Docker Container                       │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ┌────────────────────────────────────────────┐    │
│  │ Supervisord (Process Manager)              │    │
│  │ - Manages Spring Boot & Nginx              │    │
│  │ - Auto-restart on failure                  │    │
│  │ - Unified logging                          │    │
│  └────────────────────────────────────────────┘    │
│         │                          │                │
│         ▼                          ▼                │
│  ┌──────────────────┐    ┌──────────────────┐     │
│  │  Spring Boot     │    │      Nginx       │     │
│  │  API Server      │    │  Web Server      │     │
│  │  Port: 8084      │    │  Port: 8085      │     │
│  └──────────────────┘    └──────────────────┘     │
│         ▲                        │                  │
│         │                        │                  │
│         │   API Proxy            │                  │
│         └────────────────────────┘                  │
│              /api/* → localhost:8084                │
│                                                      │
│  Database Access:                                   │
│  └─► MySQL (configured via env vars)                │
└─────────────────────────────────────────────────────┘

External Connections:
  - Port 8084: Direct API access (optional)
  - Port 8085: Web UI (Angular) + API via Nginx
```

---

## File Structure

```
school-verify-system/
├── Dockerfile.combined          # Multi-stage Dockerfile
├── nginx.conf                   # Nginx configuration with API proxy
├── supervisord.conf             # Supervisord configuration
├── docker-entrypoint.sh         # Startup script
├── docker-compose.yml           # (Optional) Docker Compose file
├── schools-verify-service/      # Spring Boot backend
│   ├── pom.xml
│   └── src/
└── schools-verify-webapp-ng/    # Angular frontend
    ├── package.json
    └── src/
```

---

## Building the Docker Image

### Prerequisites

- Docker installed (version 20.10+)
- Both source projects present in the workspace

### Build Command

```bash
cd /home/christoph/Documents/Development/school-verify-system

docker build \
  -f Dockerfile.combined \
  -t school-verify-front-and-backend:latest \
  .
```

### Build with Custom Registry

```bash
docker build \
  -f Dockerfile.combined \
  -t your-registry/school-verify:1.0.0 \
  .
```

---

## Running the Container

### Basic Execution

```bash
docker run -d \
  -p 8084:8084 \
  -p 8085:8085 \
  --name school-verify \
  school-verify-front-and-backend:latest
```

### With Environment Variables

```bash
docker run -d \
  -p 8084:8084 \
  -p 8085:8085 \
  -e DB_HOST=mysql-server \
  -e DB_PORT=3306 \
  -e DB_NAME=schools_verify \
  -e DB_USER=root \
  -e DB_PASSWORD=your-password \
  -e JAVA_OPTS="-Xmx1g -Xms512m" \
  --name school-verify \
  school-verify-front-and-backend:latest
```

### With Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  school-verify:
    build:
      context: .
      dockerfile: Dockerfile.combined
    ports:
      - "8084:8084"
      - "8085:8085"
    environment:
      DB_HOST: mysql-service
      DB_PORT: 3306
      DB_NAME: schools_verify
      DB_USER: root
      DB_PASSWORD: your-password
      JAVA_OPTS: "-Xmx1g -Xms512m"
    depends_on:
      - mysql-service
    restart: always

  mysql-service:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: your-password
      MYSQL_DATABASE: schools_verify
    volumes:
      - mysql-data:/var/lib/mysql
    ports:
      - "3306:3306"

volumes:
  mysql-data:
```

Run with Compose:

```bash
docker-compose up -d
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | `localhost` | MySQL database host |
| `DB_PORT` | `3306` | MySQL database port |
| `DB_NAME` | `schools_verify_dev` | Database name |
| `DB_USER` | `root` | Database username |
| `DB_PASSWORD` | `Venus@18` | Database password |
| `JAVA_OPTS` | `-Xmx512m -Xms256m` | JVM memory options |
| `BACKEND_HOST` | `localhost` | Backend hostname |
| `BACKEND_PORT` | `8084` | Backend port |
| `BACKEND_SCHEME` | `http` | Backend scheme (http/https) |

---

## Accessing the Application

### Frontend
- **URL**: `http://localhost:8085`
- **Direct API calls** are automatically proxied to the backend

### Backend (Direct Access - Optional)
- **URL**: `http://localhost:8084/api/...`
- **Swagger UI**: `http://localhost:8084/swagger-ui.html`

### Container Logs

```bash
# View all logs
docker logs -f school-verify

# View logs from supervisor
docker exec school-verify tail -f /var/log/supervisor/supervisord.log

# View Spring Boot logs
docker exec school-verify tail -f /var/log/supervisor/springboot.log

# View Nginx logs
docker exec school-verify tail -f /var/log/nginx/access.log
```

### Interactive Shell

```bash
docker exec -it school-verify /bin/sh
```

---

## API Proxy Configuration

The Nginx configuration automatically proxies API requests to Spring Boot:

```
Incoming Request:  http://localhost:8085/api/schools
         │
         ▼
    Nginx (8085)
         │
         ├─ Static asset? → /usr/share/nginx/html
         │
         └─ /api/* path? → Proxy to http://localhost:8084
                            ▼
                    Spring Boot (8084)
```

### API Proxy Features

- **Automatic routing**: `/api/*` → Spring Boot
- **Header forwarding**: X-Real-IP, X-Forwarded-For, etc.
- **Connection upgrade**: Supports WebSocket
- **Timeout handling**: 60s timeouts for long operations
- **Gzip compression**: Automatic compression of responses

---

## Health Checks

The container includes health checks that verify:

1. **Nginx availability**: HTTP 200 on `/health`
2. **Service responsiveness**: Every 30 seconds
3. **Failure handling**: 3 retries before marking unhealthy

Check container health:

```bash
docker inspect --format='{{.State.Health.Status}}' school-verify
```

---

## Logging Strategy

All logs are centralized and stored in `/var/log/supervisor/`:

| Service | Log File | Max Size | Backups |
|---------|----------|----------|---------|
| **Spring Boot** | `/var/log/supervisor/springboot.log` | 10MB | 3 |
| **Spring Boot (Errors)** | `/var/log/supervisor/springboot_error.log` | 10MB | 3 |
| **Nginx Access** | `/var/log/nginx/access.log` | 10MB | 3 |
| **Nginx Errors** | `/var/log/nginx/error.log` | 10MB | 3 |
| **Supervisord** | `/var/log/supervisor/supervisord.log` | System default | - |

### Log Rotation

Logs are automatically rotated by supervisor when they exceed the max size. The last 3 backups are kept.

---

## Process Management with Supervisord

### View Running Services

```bash
docker exec school-verify supervisorctl status
```

Expected output:
```
springboot                       RUNNING   pid 25, uptime 0:00:15
nginx                            RUNNING   pid 26, uptime 0:00:10
```

### Restart Services

```bash
# Restart Spring Boot
docker exec school-verify supervisorctl restart springboot

# Restart Nginx
docker exec school-verify supervisorctl restart nginx

# Restart all
docker exec school-verify supervisorctl restart all
```

### View Service Logs via Supervisorctl

```bash
docker exec school-verify supervisorctl tail springboot
docker exec school-verify supervisorctl tail nginx
```

---

## Networking

### Container Communication

- **Spring Boot → Nginx**: Nginx can call Spring Boot at `http://localhost:8084`
- **Nginx → Spring Boot**: Proxy configured in upstream block
- **Frontend → Backend**: Automatically proxied via Nginx

### External Network Access

```bash
# Allow only specific IPs
docker run -d \
  --ip 0.0.0.0 \
  --network my-network \
  -p 127.0.0.1:8085:8085 \
  school-verify-front-and-backend:latest
```

---

## Performance Optimization

### Image Size

The resulting image is optimized:
- **Alpine Linux base**: Minimal OS footprint
- **Multi-stage build**: Removes intermediate build artifacts
- **Selective copying**: Only necessary files included

Typical image sizes:
- Java base image: ~120MB
- Dependencies & tools: ~100MB
- Application files: ~150MB
- **Total**: ~350-400MB (approximately)

### Memory Configuration

Adjust Java heap size via `JAVA_OPTS`:

```bash
# For low-memory environments (512MB)
docker run -e JAVA_OPTS="-Xmx256m -Xms128m" ...

# For production (4GB)
docker run -e JAVA_OPTS="-Xmx3g -Xms1g" ...
```

### CPU & Memory Limits

```bash
docker run -d \
  --memory="1g" \
  --cpus="2" \
  -p 8085:8085 \
  school-verify-front-and-backend:latest
```

---

## Troubleshooting

### Backend Not Responding

1. **Check if Spring Boot started**:
   ```bash
   docker exec school-verify supervisorctl status springboot
   ```

2. **View Spring Boot logs**:
   ```bash
   docker exec school-verify tail -100 /var/log/supervisor/springboot.log
   ```

3. **Common issues**:
   - Database connection failed → Check `DB_*` environment variables
   - Port already in use → Change port mapping
   - Memory limit exceeded → Increase `JAVA_OPTS`

### Frontend Not Loading

1. **Check Nginx status**:
   ```bash
   docker exec school-verify supervisorctl status nginx
   ```

2. **Test frontend availability**:
   ```bash
   curl http://localhost:8085
   ```

3. **View Nginx errors**:
   ```bash
   docker exec school-verify tail -100 /var/log/nginx/error.log
   ```

### API Calls Failing

1. **Check proxy configuration**:
   ```bash
   docker exec school-verify cat /etc/nginx/conf.d/default.conf | grep -A 10 "upstream backend"
   ```

2. **Test backend directly**:
   ```bash
   curl http://localhost:8084/api/...
   ```

3. **Check Spring Boot connectivity**:
   ```bash
   docker exec school-verify nc -zv localhost 8084
   ```

### Container Won't Start

1. **Check container logs**:
   ```bash
   docker logs school-verify
   ```

2. **Check supervisord logs**:
   ```bash
   docker exec school-verify cat /var/log/supervisor/supervisord.log
   ```

3. **Rebuild image**:
   ```bash
   docker build --no-cache -f Dockerfile.combined -t school-verify-front-and-backend:latest .
   ```

---

## Security Considerations

### Secrets Management

⚠️ **Never commit credentials to version control**

Use environment variables or secret management:

```bash
# Using Docker secrets (Swarm mode)
echo "Venus@18" | docker secret create db_password -

 docker run -d \
   --secret db_password \
   -e DB_PASSWORD=/run/secrets/db_password \
   school-verify-front-and-backend:latest
```

### SSL/TLS Configuration

To enable HTTPS for the Angular frontend:

1. Add SSL certificates to Nginx config
2. Modify `/etc/nginx/conf.d/default.conf`:
   ```nginx
   listen 8085 ssl http2;
   ssl_certificate /etc/certs/fullchain.pem;
   ssl_certificate_key /etc/certs/privkey.pem;
   ```

3. Mount certificates when running:
   ```bash
    docker run -d \
      -v /path/to/certs:/etc/certs:ro \
      -p 8085:8085 \
      school-verify-front-and-backend:latest
   ```

### Network Isolation

```bash
# Create isolated network
docker network create school-verify-network

# Run container on custom network
docker run -d \
  --network school-verify-network \
  --name school-verify \
  school-verify-front-and-backend:latest
```

---

## Testing the Application

### Test Backend Connectivity

```bash
# Health check
curl http://localhost:8084/api/schools

# View Swagger API docs
curl http://localhost:8084/swagger-ui.html
```

### Test Frontend Accessibility

```bash
# Get index.html
curl http://localhost:8085/

# Test API proxy
curl http://localhost:8085/api/schools
```

### Load Testing

```bash
# Using Apache Bench
ab -n 100 -c 10 http://localhost:8085/

# Using wrk (better for concurrency)
wrk -t4 -c100 -d30s http://localhost:8085/
```

---

## Deployment Scenarios

### Local Development

```bash
docker run -d \
  -p 8084:8084 \
  -p 8085:8085 \
  -e DB_HOST=localhost \
  --name school-verify-dev \
  school-verify-front-and-backend:latest
```

### Production Deployment

```bash
docker run -d \
  -p 8084:8084 \
  -p 8085:8085 \
  -e DB_HOST=prod-mysql-host \
  -e DB_PASSWORD=<secure-password> \
  -e JAVA_OPTS="-Xmx2g -Xms1g" \
  --memory="4g" \
  --cpus="4" \
  --restart always \
  --name school-verify-prod \
  school-verify-front-and-backend:latest
```

### Kubernetes Deployment

Create `k8s-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: school-verify
spec:
  replicas: 3
  selector:
    matchLabels:
      app: school-verify
  template:
    metadata:
      labels:
        app: school-verify
    spec:
      containers:
      - name: school-verify
        image: school-verify-front-and-backend:latest
        ports:
        - containerPort: 8084
        - containerPort: 8085
        env:
        - name: DB_HOST
          value: mysql-service
        - name: JAVA_OPTS
          value: "-Xmx1g -Xms512m"
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8085
          initialDelaySeconds: 30
          periodSeconds: 10
```

Deploy:

```bash
kubectl apply -f k8s-deployment.yaml
```

---

## Maintenance

### Update Spring Boot

1. Update `pom.xml` in `schools-verify-service/`
2. Rebuild the image:
   ```bash
   docker build -f Dockerfile.combined -t school-verify-front-and-backend:latest .
   ```

### Update Angular Dependencies

1. Update `package.json` in `schools-verify-webapp-ng/`
2. Rebuild the image:
   ```bash
   docker build -f Dockerfile.combined -t school-verify-front-and-backend:latest .
   ```

### Clean Up

```bash
# Stop container
docker stop school-verify

# Remove container
docker rm school-verify

# Remove image
docker rmi school-verify-front-and-backend:latest

# Clean up unused resources
docker system prune -a
```

---

## Additional Resources

- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Spring Boot Docker Guide](https://spring.io/guides/gs/spring-boot-docker/)
- [Nginx Proxy Pass Documentation](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)
- [Supervisord Documentation](http://supervisord.org/)
- [Alpine Linux Documentation](https://alpinelinux.org/about/)

---

## Support & Troubleshooting

For issues or questions:

1. Check the troubleshooting section above
2. Review container logs
3. Verify environment variables
4. Check network connectivity
5. Review resource limits and memory allocation

---

**Last Updated**: April 9, 2026
**Version**: 1.0.0

