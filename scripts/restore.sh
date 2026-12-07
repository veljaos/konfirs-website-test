#!/usr/bin/env bash
# Putting a backup back. Read this before you need it, not while you need it.
#
#   bash scripts/restore.sh /var/backups/konfirs/2027-01-02T030000Z
#
# It refuses to run without CONFIRM=yes, because it drops what is there now.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FROM="${1:?give the backup directory}"
COMPOSE="docker compose -f $HERE/docker/docker-compose.yml --env-file $HERE/.env"
DB_USER="${POSTGRES_USER:-konfirs}"
DB_NAME="${POSTGRES_DB:-konfirs}"

[ -f "$FROM/database.dump" ] || { echo "No database.dump in $FROM" >&2; exit 1; }

if [ "${CONFIRM:-}" != "yes" ]; then
  echo "This replaces the database and the uploads with the copy in $FROM."
  echo "Run it again with CONFIRM=yes if that is what you mean to do."
  exit 1
fi

echo "Stopping the application so nothing writes while this runs."
$COMPOSE stop web

echo "Database"
$COMPOSE exec -T db psql -U "$DB_USER" -d postgres \
  -c "DROP DATABASE IF EXISTS ${DB_NAME}_old" \
  -c "ALTER DATABASE $DB_NAME RENAME TO ${DB_NAME}_old" \
  -c "CREATE DATABASE $DB_NAME OWNER $DB_USER"
$COMPOSE exec -T db psql -U "$DB_USER" -d "$DB_NAME" \
  -c 'CREATE EXTENSION IF NOT EXISTS vector; CREATE EXTENSION IF NOT EXISTS pg_trgm; CREATE EXTENSION IF NOT EXISTS unaccent;'
$COMPOSE exec -T db pg_restore -U "$DB_USER" -d "$DB_NAME" --no-owner < "$FROM/database.dump"

if [ -f "$FROM/uploads.tar.zst" ]; then
  echo "Uploads"
  zstd -dc "$FROM/uploads.tar.zst" | $COMPOSE exec -T web tar -C /data -xf -
fi

echo "Starting the application"
$COMPOSE up -d web
$COMPOSE exec -T web node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>r.json()).then(j=>console.log(j))"

echo
echo "The old database is still there as ${DB_NAME}_old. Drop it once you are"
echo "satisfied: psql -c 'DROP DATABASE ${DB_NAME}_old'."
echo "Rebuild the search index: docker compose exec web pnpm reindex"
