#!/bin/bash
# Builds the school-verify image (webapp + service) from the repo root and pushes it to Docker Hub.
# Usage: ./build-and-push.sh [tag]   (default tag: latest)

#./build-and-push.sh          # builds and pushes 212171077/school-verify-front-and-backend:latest
#./build-and-push.sh v1.0     # use a specific tag instead of latest

set -e

# The combined Dockerfile lives in the repo root, which is the build context.
cd "$(dirname "$0")/.."

IMAGE="212171077/school-verify-front-and-backend"
TAG="${1:-latest}"

echo "🔹 Building $IMAGE:$TAG..."
docker build -f Dockerfile.combined -t "$IMAGE:$TAG" .

echo "🔹 Pushing $IMAGE:$TAG..."
docker push "$IMAGE:$TAG"

echo "🚀 Done. On the server pull and restart the container."
