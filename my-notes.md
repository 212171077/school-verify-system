# Follow logs for compose service (default)
./view-logs.sh -f

# Show last 500 lines and follow
./view-logs.sh -n 500 -f

# Show logs and filter for ERROR (case-insensitive)
./view-logs.sh -g ERROR -f

# Use explicit container name
./view-logs.sh -c school-verify-app -f

# Use explicit service name (if compose uses a different one)
./view-logs.sh -s school-verify -f

# Show last 200 lines and follow
docker compose exec school-verify tail -n 1500 -f /var/log/supervisor/springboot.log

# Follow the error log too (separate terminal)
docker compose exec school-verify tail -n 200 -f /var/log/supervisor/springboot_error.log


Push Image:
========================================================================

Build and push with default tag (latest):
./scripts/push-image.sh
chmod +x scripts/push-image.sh
Build and push with a version tag:
./scripts/push-image.sh 1.0.0


