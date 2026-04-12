# 🔧 Docker Configuration - Production Database Setup

## ✅ UPDATED: Docker Now Connects to Production Database

Your Docker container is now configured to connect to the **production database** at:
```
jdbc:mysql://154.0.166.216:3306/schools_verify
```

---

## 📋 Changes Made

### **1. supervisord.conf** ✅
The Spring Boot startup command now includes hardcoded database credentials:
```bash
command=java %(ENV_JAVA_OPTS)s -jar /app/backend.jar \
    --server.port=8084 \
    --spring.datasource.url=jdbc:mysql://154.0.166.216:3306/schools_verify?useSSL=false \
    --spring.datasource.username=root \
    --spring.datasource.password=Venus@18
```

**What this does:**
- Overrides any `application.properties` database settings
- Spring Boot connects to the external production database
- Username: `root`
- Password: `Venus@18`

### **2. docker-compose.yml** ✅
- Removed MySQL service (no longer needed)
- Removed database environment variables
- Kept only Java memory and backend config

### **3. .env** ✅
Updated with a note that database is hardcoded

---

## 🚀 How It Works

### **Connection Flow:**

```
Docker Container Starts
         ↓
supervisord launches Spring Boot
         ↓
Java command passes:
  --spring.datasource.url=jdbc:mysql://154.0.166.216:3306/schools_verify
  --spring.datasource.username=root
  --spring.datasource.password=Venus@18
         ↓
Spring Boot connects to production database
         ↓
✅ Connected to: 154.0.166.216:3306/schools_verify
```

### **Priority Order (Spring Boot):**
1. ✅ **Command-line arguments** (from supervisord.conf) ← USED
2. Environment variables (from .env file)
3. application.properties file (fallback)

---

## ✅ Start Docker

Now you can start the application:

```bash
cd /home/christoph/Documents/Development/school-verify-system
docker-compose up -d
```

**The application will:**
1. Build the Docker image
2. Start the container
3. Start supervisord
4. Start Spring Boot with production database connection
5. Start Nginx

**Access:**
- Frontend: http://localhost:8085
- API: http://localhost:8085/api/schools
- Backend: http://localhost:8084/api/schools

---

## 🔍 Verify Connection

Check if Spring Boot connected successfully:

```bash
# View logs
docker-compose logs -f school-verify

# Look for:
# "HikariPool-1 - Starting..." - connection pool initialized
# "Tomcat started on port(s): 8084" - server ready

# Or check directly
curl http://localhost:8084/api/schools
```

---

## 📝 Configuration Details

| Setting | Value |
|---------|-------|
| **Database Host** | `154.0.166.216` |
| **Database Port** | `3306` |
| **Database Name** | `schools_verify` |
| **Username** | `root` |
| **Password** | `Venus@18` |
| **SSL** | `false` |
| **Location** | `supervisord.conf` line 18 |

---

## ⚠️ Important Notes

### **For Development:**
- To use local database, edit `supervisord.conf` and change:
  ```
  --spring.datasource.url=jdbc:mysql://localhost:3306/schools_verify_dev?useSSL=false
  ```
  - Then rebuild: `docker build -f Dockerfile.combined -t school-verify-front-and-backend:latest .`

### **For Production:**
- Current setup connects to external production database ✅
- Ensure port 3306 is accessible from Docker host to 154.0.166.216
- Connection must traverse network (verify firewall rules)

### **Security Consideration:**
- Credentials are embedded in the image
- For production with secrets management, see [DOCKER_SETUP.md](./DOCKER_SETUP.md) → Security section

---

## 🎯 Files Modified

1. ✅ `supervisord.conf` - Database connection hardcoded
2. ✅ `docker-compose.yml` - MySQL service removed
3. ✅ `.env` - Updated with note about hardcoded database
4. ✅ `application.properties` - Already has localhost fallback

---

## ✨ Ready to Run

Everything is configured. Just start:

```bash
docker-compose up -d
```

Your Docker container will connect to the production database at `154.0.166.216:3306/schools_verify` ✅

---

*Updated: April 9, 2026*

