#!/bin/sh
# Nightly database backup, kept for 14 days. Run from cron on the host, e.g.:
#   30 2 * * * /opt/iumgame/server/deploy/backup.sh /var/backups/bitania
set -e
DIR="${1:-/var/backups/bitania}"
KEEP_DAYS="${KEEP_DAYS:-14}"
cd "$(dirname "$0")"
mkdir -p "$DIR"
chmod 700 "$DIR"
FILE="$DIR/bitania-$(date +%Y-%m-%d).sql.gz"
docker compose exec -T database pg_dump -U bitania bitania | gzip > "$FILE"
chmod 600 "$FILE"
find "$DIR" -name 'bitania-*.sql.gz' -mtime +"$KEEP_DAYS" -delete
