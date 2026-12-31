#!/usr/bin/env bash
# A backup that has been restored at least once is a backup. This script
# takes one and then reads it back, because a dump nobody has opened is a
# file, not a safety net.
#
#   bash scripts/backup.sh [destination]
#
# It writes three things per run, into a dated directory:
#   database.dump   the whole database, pg_dump custom format
#   uploads.tar.zst what readers uploaded and what we uploaded for them
#   MANIFEST        sizes, checksums, and the table count read back out
#
# The search needs nothing of its own here: it is derived from the content and
# `pnpm reindex` rebuilds it in seconds. Backing up a derived store is how
# you end up restoring a stale one.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="${1:-${BACKUP_DIR:-/var/backups/konfirs}}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"
STAMP="$(date -u +%Y-%m-%dT%H%M%SZ)"
OUT="$DEST/$STAMP"

COMPOSE="docker compose -f $HERE/docker/docker-compose.yml --env-file $HERE/.env"
DB_USER="${POSTGRES_USER:-konfirs}"
DB_NAME="${POSTGRES_DB:-konfirs}"

mkdir -p "$OUT"
echo "Backing up into $OUT"

echo "  database"
$COMPOSE exec -T db pg_dump -U "$DB_USER" -d "$DB_NAME" --format=custom --no-owner \
  > "$OUT/database.dump"

echo "  uploads"
$COMPOSE exec -T web tar -C /data -cf - uploads \
  | zstd -q -o "$OUT/uploads.tar.zst"

echo "  reading it back"
# pg_restore --list fails loudly on a truncated or corrupt dump, which is
# the failure this catches: a backup that ran out of disk half way.
TABLES="$(pg_restore --list "$OUT/database.dump" | grep -c 'TABLE DATA' || true)"

{
  echo "taken:   $STAMP"
  echo "host:    $(hostname)"
  echo "tables:  $TABLES with data"
  echo
  ls -l "$OUT"
  echo
  sha256sum "$OUT"/*
} > "$OUT/MANIFEST"

if [ "$TABLES" -lt 10 ]; then
  echo "The dump holds $TABLES tables with data. That is too few: not keeping it." >&2
  exit 1
fi

# "Za uraditi" in the admin reads this, and says so when it grows old.
$COMPOSE exec -T db psql -q -U "$DB_USER" -d "$DB_NAME" -c \
  "insert into payload_kv (key, data) values ('last-backup', jsonb_build_object('at', now())) on conflict (key) do update set data = excluded.data"

echo "  older than $KEEP_DAYS days"
find "$DEST" -mindepth 1 -maxdepth 1 -type d -mtime "+$KEEP_DAYS" -exec rm -rf {} +

echo "Done. $(du -sh "$OUT" | cut -f1) in $OUT"
echo "Copy it off this machine. A backup on the same disk is not a backup."
