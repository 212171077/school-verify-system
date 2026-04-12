#!/usr/bin/env bash
# View logs for the School Verify Docker service/container
# Usage:
#   ./scripts/view-logs.sh                # follow logs for default service/container
#   ./scripts/view-logs.sh -s service     # use docker compose service name instead
#   ./scripts/view-logs.sh -c container   # use docker container name/id instead
#   ./scripts/view-logs.sh -n 100         # show last N lines (default 200)
#   ./scripts/view-logs.sh -f             # follow (tail -f)
#   ./scripts/view-logs.sh -g pattern     # pipe logs through grep --line-buffered
# Examples:
#   ./scripts/view-logs.sh -f -n 500
#   ./scripts/view-logs.sh -s school-verify -g ERROR

set -euo pipefail

# Defaults (match values in repo's docker-compose.yml)
DEFAULT_SERVICE="school-verify"
DEFAULT_CONTAINER="school-verify-app"
TAIL_LINES=200
FOLLOW_FLAG=""
GREP_PATTERN=""

print_usage() {
  sed -n '1,120p' "$0" | sed -n '1,40p'
}

while getopts ":s:c:n:fg:h" opt; do
  case ${opt} in
    s ) SERVICE_NAME="$OPTARG" ;;
    c ) CONTAINER_NAME="$OPTARG" ;;
    n ) TAIL_LINES="$OPTARG" ;;
    f ) FOLLOW_FLAG="-f" ;;
    g ) GREP_PATTERN="$OPTARG" ;;
    h ) print_usage; exit 0 ;;
    \? ) echo "Invalid option: -$OPTARG" 1>&2; print_usage; exit 1 ;;
    : ) echo "Invalid option: -$OPTARG requires an argument" 1>&2; print_usage; exit 1 ;;
  esac
done
shift $((OPTIND -1))

SERVICE_NAME="${SERVICE_NAME:-$DEFAULT_SERVICE}"
CONTAINER_NAME="${CONTAINER_NAME:-$DEFAULT_CONTAINER}"

# Determine which docker-compose command exists
if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
  COMPOSE_CMD="docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE_CMD="docker-compose"
else
  echo "Neither 'docker compose' nor 'docker-compose' command found in PATH." >&2
  exit 2
fi

# Try docker compose logs first (prefer service-level logs)
echo "Using compose command: $COMPOSE_CMD"

set +e
${COMPOSE_CMD} ps --services >/dev/null 2>&1
COMPOSE_OK=$?
set -e

PIPE_CMD=""
if [ -n "$GREP_PATTERN" ]; then
  # Use --line-buffered so grep updates in real time when following
  PIPE_CMD=" | grep --line-buffered -i --color=always '$GREP_PATTERN'"
fi

# Build compose logs command
COMPOSE_LOGS_CMD="$COMPOSE_CMD logs $FOLLOW_FLAG --tail=$TAIL_LINES $SERVICE_NAME"

# If compose is available and the service exists, use it. Otherwise fall back to docker logs for container
if [ $COMPOSE_OK -eq 0 ]; then
  # Check if the service is present in the compose project
  if ${COMPOSE_CMD} ps --services | grep -q "^$SERVICE_NAME$"; then
    echo "Showing logs for compose service: $SERVICE_NAME (last $TAIL_LINES lines)"
    # shellcheck disable=SC2086
    eval "$COMPOSE_LOGS_CMD $PIPE_CMD"
    exit 0
  fi
fi

# Fallback to docker logs on container name
if docker ps --format '{{.Names}}' | grep -q "^$CONTAINER_NAME$"; then
  echo "Compose service not found; falling back to container logs for: $CONTAINER_NAME"
  DOCKER_LOGS_CMD="docker logs $FOLLOW_FLAG --tail $TAIL_LINES $CONTAINER_NAME"
  # shellcheck disable=SC2086
  eval "$DOCKER_LOGS_CMD $PIPE_CMD"
  exit 0
fi

# If we reach here, neither compose service nor named container found
echo "Could not find compose service '$SERVICE_NAME' nor running container named '$CONTAINER_NAME'." >&2
echo "Available containers:"
docker ps --format '  {{.Names}}\t{{.Image}}\t{{.Status}}'
exit 3

