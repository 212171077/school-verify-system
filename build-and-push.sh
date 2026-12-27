#!/usr/bin/env bash
# Build and push helper for School Verify combined image
# Usage:
#   ./scripts/build-and-push.sh [tag]
# Examples:
#   ./scripts/build-and-push.sh            -> builds and pushes :latest
#   ./scripts/build-and-push.sh 1.0.0      -> builds and pushes :1.0.0
#
# Environment overrides:
#   DOCKER_USER - Docker Hub username (defaults to 212171077)
#   DOCKER_REGISTRY - Optional registry prefix (e.g., my-registry.example.com)

set -euo pipefail

# --- Configuration ---
IMAGE_NAME="school-verify-front-and-backend"
TAG="${1:-latest}"
DOCKER_USER="${DOCKER_USER:-212171077}"
DOCKER_REGISTRY="${DOCKER_REGISTRY:-}"   # leave empty for Docker Hub

if [[ -n "$DOCKER_REGISTRY" ]]; then
  REMOTE_REPO="$DOCKER_REGISTRY/$DOCKER_USER/$IMAGE_NAME"
else
  REMOTE_REPO="$DOCKER_USER/$IMAGE_NAME"
fi

LOCAL_IMAGE="$IMAGE_NAME:$TAG"
REMOTE_IMAGE="$REMOTE_REPO:$TAG"
DOCKERFILE="Dockerfile.combined"

# --- Helpers ---
log() { echo "[push-image] $*"; }
error() { echo "[push-image][ERROR] $*" >&2; }

# --- Preconditions ---
if ! command -v docker >/dev/null 2>&1; then
  error "docker CLI not found. Install Docker and try again."
  exit 2
fi

# ensure docker daemon is available
if ! docker info >/dev/null 2>&1; then
  error "Docker does not appear to be running or you don't have access. Start Docker and try again."
  exit 3
fi

log "Building image $LOCAL_IMAGE from $DOCKERFILE (no-cache)"
# Build image (no cache) as requested
docker build --no-cache -f "$DOCKERFILE" -t "$LOCAL_IMAGE" .

# Uses the credentials already stored by Docker (docker login), no password prompt
log "Tagging local image $LOCAL_IMAGE -> $REMOTE_IMAGE"
docker tag "$LOCAL_IMAGE" "$REMOTE_IMAGE"

log "Pushing $REMOTE_IMAGE"
if docker push "$REMOTE_IMAGE"; then
  log "Push succeeded: $REMOTE_IMAGE"
else
  error "Push failed for $REMOTE_IMAGE"
  exit 5
fi

log "Done. Local image: $LOCAL_IMAGE, Remote: $REMOTE_IMAGE"

# Optional: print next steps
cat <<EOF
Next steps (optional):
 - Verify on Docker Hub: https://hub.docker.com/r/$DOCKER_USER/$IMAGE_NAME
 - Pull on another machine: docker pull $REMOTE_IMAGE
EOF

