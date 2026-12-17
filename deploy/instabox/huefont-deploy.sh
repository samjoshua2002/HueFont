#!/usr/bin/env bash
# Keeps the HueFont API running on this machine and in step with GitHub.
#
# Run by huefont-deploy.timer every minute (and once at boot):
#   1. Fetches the tracked branch.
#   2. If the API's source changed (apps/api, packages/core, package-lock.json),
#      builds a new Docker image and swaps the container, rolling back if the
#      new one fails its health check.
#   3. Otherwise checks /health and restarts the container if it stopped answering.
#
# Usage: huefont-deploy.sh [--force]   (--force rebuilds even when nothing changed)
set -euo pipefail

REPO_DIR="${REPO_DIR:-/data/workspace/huefont}"
REPO_URL="${REPO_URL:-https://github.com/samjoshua2002/HueFont.git}"
BRANCH="${BRANCH:-main}"
ENV_FILE="${ENV_FILE:-/data/workspace/huefont-api.env}"
NAME="huefont-api"
HOST_PORT="${HOST_PORT:-8787}"
FORCE="${1:-}"

log() { echo "[huefont-deploy] $*"; }

# One run at a time.
exec 9>/tmp/huefont-deploy.lock
flock -n 9 || { log "another run is in progress"; exit 0; }

if [ ! -d "$REPO_DIR/.git" ]; then
  log "cloning $REPO_URL"
  git clone --quiet --branch "$BRANCH" "$REPO_URL" "$REPO_DIR"
fi
cd "$REPO_DIR"

git fetch --quiet origin "$BRANCH"
commit="$(git rev-parse "origin/$BRANCH")"
# Hash of only what goes into the API image, so website-only commits don't rebuild it.
source_hash="$(git rev-parse "$commit:apps/api" "$commit:packages/core" "$commit:package-lock.json" | sha1sum | cut -c1-12)"
running_hash="$(docker inspect -f '{{ index .Config.Labels "huefont.source" }}' "$NAME" 2>/dev/null || true)"

healthy() {
  for _ in $(seq 1 "${1:-1}"); do
    curl -fsS --max-time 5 "http://127.0.0.1:$HOST_PORT/health" >/dev/null 2>&1 && return 0
    sleep 2
  done
  return 1
}

start_container() {
  docker run -d --name "$NAME" \
    --restart unless-stopped \
    --init \
    --shm-size 1g \
    --tmpfs /tmp:size=1g \
    --memory 5g \
    --env-file "$ENV_FILE" \
    -p "127.0.0.1:$HOST_PORT:10000" \
    "$1" >/dev/null
}

if [ "$FORCE" != "--force" ] && [ "$running_hash" = "$source_hash" ]; then
  if [ "$(docker inspect -f '{{.State.Running}}' "$NAME" 2>/dev/null)" != "true" ] || ! healthy 3; then
    log "container not healthy, restarting"
    docker start "$NAME" >/dev/null 2>&1 || docker restart "$NAME" >/dev/null
    healthy 30 && log "healthy again" || log "still unhealthy after restart"
  fi
  exit 0
fi

log "deploying ${commit:0:7} (source $source_hash, was ${running_hash:-none})"
git -c advice.detachedHead=false checkout --quiet --force "$commit"

image="huefont-api:$source_hash"
docker build --quiet --label "huefont.source=$source_hash" --label "huefont.commit=$commit" \
  -f apps/api/Dockerfile -t "$image" . >/dev/null

previous="$(docker inspect -f '{{.Config.Image}}' "$NAME" 2>/dev/null || true)"
docker rm -f "$NAME" >/dev/null 2>&1 || true
start_container "$image"

if healthy 45; then
  log "live: ${commit:0:7}"
  docker tag "$image" huefont-api:current
  # Each image is ~3.8 GB on a 16 GB disk: keep only the live one (plus "current"), and drop the build cache.
  for old in $(docker images huefont-api --format "{{.Tag}}" | grep -vxE "current|$source_hash"); do
    docker rmi "huefont-api:$old" >/dev/null 2>&1 || true
  done
  docker builder prune -f --filter "until=1h" >/dev/null 2>&1 || true
else
  log "new build failed its health check"
  docker logs --tail 40 "$NAME" 2>&1 | sed 's/^/  /' || true
  if [ -n "$previous" ]; then
    log "rolling back to $previous"
    docker rm -f "$NAME" >/dev/null 2>&1 || true
    start_container "$previous"
  fi
  exit 1
fi
