#!/bin/sh
# Nightly database backup, run on the VPS from the project folder by cron:
#   15 3 * * * cd /home/deploy/masjidosmnapp && ./scripts/backup.sh >> backups/backup.log 2>&1
#
# Keeps 14 days of dumps in ./backups and, if rclone has a remote named "offsite"
# (e.g. Backblaze B2, see docs/DEPLOY.md), copies each dump off the server too.
set -eu

BACKUP_DIR="$(pwd)/backups"
KEEP_DAYS=14
STAMP=$(date -u +%Y-%m-%d_%H%M)
FILE="$BACKUP_DIR/masjid_$STAMP.dump"

mkdir -p "$BACKUP_DIR"
# Custom format (-Fc): compressed, and restorable table by table with pg_restore.
docker compose exec -T db pg_dump -U masjid -d masjid -Fc > "$FILE.tmp"
mv "$FILE.tmp" "$FILE"
echo "$(date -u +%FT%TZ) wrote $FILE ($(du -h "$FILE" | cut -f1))"

find "$BACKUP_DIR" -name 'masjid_*.dump' -mtime +"$KEEP_DAYS" -delete

if command -v rclone >/dev/null 2>&1 && rclone listremotes | grep -q '^offsite:'; then
  rclone copy "$FILE" offsite:masjid-backups/
  rclone delete --min-age "${KEEP_DAYS}d" offsite:masjid-backups/
  echo "$(date -u +%FT%TZ) uploaded to offsite"
else
  echo "$(date -u +%FT%TZ) WARNING: no rclone remote 'offsite'; backup is only on this server"
fi
