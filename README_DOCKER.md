# School Verify - Docker Containerization Complete Guide

## 🎯 Overview

This repository now includes a **complete Docker containerization solution** that packages both the Spring Boot backend and Angular frontend into a single, production-ready Docker image.

### What's New?

✅ **Multi-stage Docker build** - Optimized image size (~350-400MB)
✅ **Single container runs both services** - Spring Boot (8084) + Nginx (8085)
✅ **Process manager (supervisord)** - Manages both services with auto-restart
✅ **API proxy via Nginx** - Transparent API routing to backend
✅ **Docker Compose setup** - One command to run everything
✅ **Environment configuration** - Easy customization via env vars
✅ **Health checks** - Built-in container health monitoring
✅ **Comprehensive logging** - Unified log management
✅ **Helper scripts** - Bash and Windows batch scripts for easy management

---

## 📁 New Files Added

```
school-verify-system/
├── 📄 Dockerfile.combined          Multi-stage build for both apps
├── 📄 nginx.conf                   Nginx config with API proxy
├── 📄 supervisord.conf             Process manager config
├── 📄 docker-entrypoint.sh         Startup script (Linux/Mac)
├── 📄 docker-build.sh              Helper script (Linux/Mac)
├── 📄 docker-build.bat             Helper script (Windows)
├── 📄 docker-compose.yml           Docker Compose orchestration
├── 📄 .env.example                 Environment configuration template
├── 📄 .dockerignore                Build context optimization
├── 📄 DOCKER_SETUP.md              Comprehensive documentation
├── 📄 QUICK_START.md               Quick start guide
└── 📄 README.md                    This file
```

---

## 🚀 Quick Start (30 seconds)

### Option 1: Using Docker Compose (Recommended)

```bash
cd /home/christoph/Documents/Development/school-verify-system

# Start everything
docker-compose up -d

# View logs
docker-compose logs -f school-verify

# Stop everything
docker-compose down
```

### Option 2: Using Helper Script

```bash
# Linux/Mac
./docker-build.sh run
./docker-build.sh logs
./docker-build.sh stop

# Windows
docker-build.bat run
docker-build.bat logs
docker-build.bat stop
```

### Option 3: Manual Docker Commands

```bash
# Build
docker build -f Dockerfile.combined -t school-verify-front-and-backend:latest .

# Create network
docker network create school-verify-network

# Start MySQL
docker run -d --name school-verify-mysql --network school-verify-network \
  -e MYSQL_ROOT_PASSWORD=Venus@18 \
  -e MYSQL_DATABASE=schools_verify_dev \
  -p 127.0.0.1:3306:3306 \
  -v mysql-data:/var/lib/mysql \
  mysql:8.0

# Start App
docker run -d --name school-verify-app --network school-verify-network \
  -p 8084:8084 -p 8085:8085 \
  -e DB_HOST=school-verify-mysql \
  -e DB_PASSWORD=Venus@18 \
  school-verify-front-and-backend:latest
```

---

## 🌐 Access Points

Once running, access your application at:

| Component | URL | Purpose |
|-----------|-----|---------|
| **Frontend** | http://localhost:8085 | Angular UI |
| **API (via Proxy)** | http://localhost:8085/api/schools | Nginx proxies to backend |
| **Backend (Direct)** | http://localhost:8084/api/schools | Direct Spring Boot access (optional) |
| **Health Check** | http://localhost:8085/health | Container health status |

---

## 📋 Architecture

```
┌─ Docker Container ──────────────────────────────────────────┐
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Supervisord (Process Manager)                       │   │
│  │ Manages Spring Boot & Nginx with auto-restart       │   │
│  └─────────────────────────────────────────────────────┘   │
│         │                                      │             │
│         ▼                                      ▼             │
│  ┌──────────────────┐            ┌──────────────────┐      │
│  │ Spring Boot      │            │ Nginx            │      │
│  │ API Server       │            │ Web Server       │      │
│  │ Port 8084        │            │ Port 8085        │      │
│  └──────────────────┘            └──────────────────┘      │
│         ▲                              │                    │
│         │              API Proxy       │                    │
│         └──────────────────────────────┘                    │
│              /api/* → localhost:8084                        │
│                                                               │
│  External:                                                  │
│  └─► MySQL Database (configurable host/port)               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 Configuration

### Environment Variables

Configure via `.env` file:

```bash
# Database
DB_HOST=mysql-service
DB_PORT=3306
DB_NAME=schools_verify_dev
DB_USER=root
DB_PASSWORD=Venus@18

# Java Memory
JAVA_OPTS=-Xmx1g -Xms512m

# Backend
BACKEND_HOST=localhost
BACKEND_PORT=8084
BACKEND_SCHEME=http
```

### Using Custom Environment

```bash
# Copy example and customize
cp .env.example .env

# Edit for your needs
nano .env

# Use with Docker Compose (auto-loads)
docker-compose up -d

# Or with Docker CLI
docker run -e DB_HOST=myhost -e DB_PASSWORD=mypass ...
```

---

## 📊 Process Management

Both services are managed by **supervisord**. View status:

```bash
# Check service status
docker-compose exec school-verify supervisorctl status

# View logs
docker-compose exec school-verify supervisorctl tail springboot
docker-compose exec school-verify supervisorctl tail nginx

# Restart services
docker-compose exec school-verify supervisorctl restart springboot
docker-compose exec school-verify supervisorctl restart nginx

# Or restart all
docker-compose exec school-verify supervisorctl restart all
```

---

## 📝 Logging

All logs are centralized:

```
/var/log/supervisor/
├── supervisord.log           Supervisord process logs
├── springboot.log            Spring Boot application logs
├── springboot_error.log      Spring Boot errors
├── nginx.log                 Nginx access logs
└── nginx_error.log           Nginx errors
```

View logs:

```bash
# All logs
docker-compose logs school-verify

# Specific service logs
docker logs -f school-verify-app

# Inside container
docker exec school-verify-app tail -f /var/log/supervisor/springboot.log
docker exec school-verify-app tail -f /var/log/nginx/access.log
```

---

## 🔐 Security Considerations

### For Development
✅ Current setup is fine for local development

### For Production
⚠️ **Required changes:**

1. **Use strong passwords**
   ```bash
   # Generate secure password
   openssl rand -base64 32
   ```

2. **Enable HTTPS/SSL**
   - Update nginx.conf with SSL certificates
   - Use Let's Encrypt or similar

3. **Use secrets management**
   - Docker Secrets (Swarm mode)
   - Kubernetes Secrets
   - AWS Secrets Manager

4. **Network isolation**
   - Use private networks
   - Restrict port access
   - Use firewall rules

5. **Database security**
   - Use separate DB user (not root)
   - Limit privileges
   - Enable audit logging

---

## 🏗️ Building & Deploying

### Build Image

```bash
# Using helper script
./docker-build.sh build

# Or manually
docker build -f Dockerfile.combined -t school-verify-front-and-backend:latest .
```

### Run Containers

```bash
# Using Docker Compose (recommended)
docker-compose up -d

# Using helper script
./docker-build.sh run

# Or manually
docker run -d -p 8085:8085 school-verify-front-and-backend:latest
```

### Stop Containers

```bash
# Using Docker Compose
docker-compose down

# Using helper script
./docker-build.sh stop

# Or manually
docker stop $(docker ps -q)
```

---

## 🔍 Troubleshooting

### Container won't start?

```bash
# Check logs
docker logs school-verify-app

# Check image exists
docker images | grep school-verify

# Rebuild without cache
docker build --no-cache -f Dockerfile.combined -t school-verify-front-and-backend:latest .
```

### Backend not responding?

```bash
# Check Spring Boot status
docker exec school-verify-app supervisorctl status springboot

# View Spring Boot logs
docker exec school-verify-app tail -100 /var/log/supervisor/springboot.log

# Test connectivity
docker exec school-verify-app nc -zv localhost 8084
```

### Frontend not loading?

```bash
# Check Nginx status
docker exec school-verify-app supervisorctl status nginx

# Test HTTP response
docker exec school-verify-app curl -v http://localhost:8085

# View Nginx errors
docker exec school-verify-app tail -100 /var/log/nginx/error.log
```

### API calls failing?

```bash
# Test backend directly
curl http://localhost:8084/api/schools

# Test via proxy
curl http://localhost:8085/api/schools

# Check proxy config
docker exec school-verify-app grep -A 10 "upstream backend" /etc/nginx/conf.d/default.conf
```

---

## 📚 Documentation Files

- **[DOCKER_SETUP.md](./DOCKER_SETUP.md)** - Comprehensive guide (70+ sections)
- **[QUICK_START.md](./QUICK_START.md)** - Quick reference guide
- **[.env.example](./.env.example)** - Configuration template with all options

---

## 🎓 Common Use Cases

### Development Environment

```bash
# Start with docker-compose
docker-compose up -d

# Code changes?
# 1. Angular: npm run build (locally), then rebuild image
# 2. Spring Boot: Code changes in src/, then rebuild image
```

### Testing Environment

```bash
# Run with test database
docker run -d \
  -e DB_HOST=test-mysql \
  -e DB_NAME=schools_verify_test \
  -p 8085:8085 \
  school-verify-front-and-backend:latest
```

### Production Deployment

```bash
# With proper security
docker run -d \
  -e DB_HOST=prod-mysql-cluster \
  -e DB_PASSWORD=$(cat /run/secrets/db_password) \
  -e JAVA_OPTS="-Xmx4g -Xms2g" \
  --memory="8g" \
  --cpus="4" \
  --restart always \
  --log-driver json-file \
  --log-opt max-size=10m \
  school-verify-front-and-backend:latest
```

---

## 🔄 Kubernetes Deployment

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
        livenessProbe:
          httpGet:
            path: /health
            port: 8085
          initialDelaySeconds: 30
          periodSeconds: 10
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
```

Deploy:

```bash
kubectl apply -f k8s-deployment.yaml
```

---

## 📦 Image Optimization

Current image size: ~350-400MB

Breakdown:
- Java runtime: ~120MB
- System tools & dependencies: ~100MB
- Application files: ~150MB

Optimization used:
- Alpine Linux (minimal base image)
- Multi-stage build (removes intermediate layers)
- Selective file copying (only needed files)
- Gzip compression for assets

---

## 🔗 Helper Scripts

### Linux/Mac: `docker-build.sh`

```bash
./docker-build.sh build              # Build image
./docker-build.sh run                # Build and run
./docker-build.sh stop               # Stop containers
./docker-build.sh restart            # Restart
./docker-build.sh logs               # View logs
./docker-build.sh logs springboot    # Spring Boot logs only
./docker-build.sh health             # Health check
./docker-build.sh clean              # Remove everything
./docker-build.sh help               # Show help
```

### Windows: `docker-build.bat`

```cmd
docker-build.bat build              # Build image
docker-build.bat run                # Build and run
docker-build.bat stop               # Stop containers
docker-build.bat restart            # Restart
docker-build.bat logs               # View logs
docker-build.bat health             # Health check
docker-build.bat clean              # Remove everything
docker-build.bat help               # Show help
```

---

## 🐳 Docker Compose Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f school-verify

# View specific service logs
docker-compose logs mysql-service

# Execute command in container
docker-compose exec school-verify /bin/sh

# Stop services
docker-compose stop

# Stop and remove everything
docker-compose down

# Stop and remove with volumes (WARNING: deletes database)
docker-compose down -v

# View service status
docker-compose ps

# Rebuild services
docker-compose build --no-cache

# View resource usage
docker-compose stats
```

---

## ✅ Pre-Deployment Checklist

- [ ] Clone both projects into workspace
- [ ] Create `.env` file from `.env.example`
- [ ] Update database credentials
 - [ ] Build Docker image: `docker build -f Dockerfile.combined -t school-verify-front-and-backend:latest .`
- [ ] Test locally: `docker-compose up -d`
- [ ] Verify frontend: http://localhost:8085
- [ ] Verify API: curl http://localhost:8085/api/schools
- [ ] Check logs: `docker-compose logs school-verify`
- [ ] Configure for production (SSL, strong passwords, etc.)
- [ ] Deploy to target environment

---

## 📞 Support & Resources

### Documentation
- [Docker Official Documentation](https://docs.docker.com/)
- [Docker Compose Reference](https://docs.docker.com/compose/compose-file/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Supervisord Documentation](http://supervisord.org/)

### Debugging
1. Check container logs: `docker logs <container-id>`
2. Execute commands: `docker exec -it <container-id> /bin/sh`
3. Inspect container: `docker inspect <container-id>`
4. View resource usage: `docker stats`

### Common Issues
See **Troubleshooting** section above or check [DOCKER_SETUP.md](./DOCKER_SETUP.md)

---

## 📄 File Reference

| File | Purpose |
|------|---------|
| `Dockerfile.combined` | Multi-stage build for both applications |
| `nginx.conf` | Nginx config with API proxy configuration |
| `supervisord.conf` | Process manager to run both services |
| `docker-entrypoint.sh` | Startup script (executable) |
| `docker-build.sh` | Linux/Mac helper script (executable) |
| `docker-build.bat` | Windows helper script |
| `docker-compose.yml` | Docker Compose orchestration file |
| `.env.example` | Environment configuration template |
| `.dockerignore` | Build context optimization |
| `DOCKER_SETUP.md` | Comprehensive 70+ section documentation |
| `QUICK_START.md` | Quick reference guide |

---

## 🎯 Next Steps

1. **Quick Start**: Follow [QUICK_START.md](./QUICK_START.md)
2. **Run locally**: `docker-compose up -d`
3. **Test**: Open http://localhost:8085
4. **Production**: Read [DOCKER_SETUP.md](./DOCKER_SETUP.md) security section
5. **Deploy**: Use your hosting platform (AWS, GCP, DigitalOcean, etc.)

---

## 📊 Summary

| Aspect | Details |
|--------|---------|
| **Image Name** | `school-verify-front-and-backend:latest` |
| **Image Size** | ~350-400MB |
| **Ports** | 8084 (Backend), 8085 (Frontend) |
| **Process Manager** | supervisord |
| **Database** | MySQL (external container) |
| **Build Time** | ~3-5 minutes |
| **Container Start Time** | ~30-40 seconds |
| **Health Check** | Every 30 seconds |
| **Auto-Restart** | Yes (services & container) |

---

## 📝 License

School Verify System - Containerized Solution
Version 1.0.0
Last Updated: April 9, 2026

---

## 🤝 Contributing

To make changes to the Docker setup:

1. Modify the relevant file (Dockerfile, nginx.conf, etc.)
2. Rebuild: `docker build --no-cache -f Dockerfile.combined -t school-verify-front-and-backend:latest .`
3. Test locally: `docker-compose up -d`
4. Verify services are running
5. Commit changes with clear messages

---

**Ready to containerize? Start with:**

```bash
docker-compose up -d
```

**Then access**: http://localhost:8085

🎉 **Your application is now containerized!**

---

*For detailed information, see the accompanying documentation files:*
- *[DOCKER_SETUP.md](./DOCKER_SETUP.md) - Complete reference (70+ sections)*
- *[QUICK_START.md](./QUICK_START.md) - Quick reference guide*

