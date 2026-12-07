#!/usr/bin/env bash
# One deploy, on the box, from the box.
#
#   bash scripts/deploy.sh
#
# The order is the whole point: back up before anything changes, build the
# new image before stopping the old one, migrate before the new code runs,
# and only call it done once the application says it is healthy. If any step
# fails the script stops and the old container is still serving.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$HERE"
COMPOSE="docker compose -f docker/docker-compose.yml --env-file .env"

say() { printf '\n== %s\n' "$1"; }

say "Backing up first"
bash scripts/backup.sh

say "Fetching"
git fetch --quiet origin
BEFORE="$(git rev-parse HEAD)"
git merge --ff-only origin/main
AFTER="$(git rev-parse HEAD)"
if [ "$BEFORE" = "$AFTER" ]; then
  echo "Already at $AFTER. Deploying it again anyway."
else
  echo "$BEFORE -> $AFTER"
  git --no-pager log --oneline "$BEFORE..$AFTER"
fi

say "Building the new image"
# Built before anything is stopped: a build that fails costs no downtime.
$COMPOSE build web

say "Migrating the database"
# Runs in a throwaway container on the new image, while the old one is still
# serving. Payload migrations are additive; a destructive one is reviewed by
# hand before it is committed.
$COMPOSE run --rm --no-deps web pnpm migrate

say "Starting the new container"
$COMPOSE up -d --no-deps web

say "Waiting for it to say it is healthy"
for _ in $(seq 1 60); do
  if $COMPOSE exec -T web node -e \
    "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" \
    2>/dev/null; then
    echo "healthy"
    break
  fi
  sleep 2
done

$COMPOSE exec -T web node -e \
  "fetch('http://127.0.0.1:3000/api/health').then(r=>r.json()).then(j=>{console.log(j);process.exit(j.status==='ok'?0:1)})"

say "Rebuilding the search index"
# After the new code, because the shape of a search document is part of it.
$COMPOSE exec -T web pnpm reindex

say "Tidying up"
docker image prune -f --filter 'label=org.opencontainers.image.title=konfirs' || true

say "Deployed $AFTER"
echo "Watch it for a minute: $COMPOSE logs -f --tail=50 web"
