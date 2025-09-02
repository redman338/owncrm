#!/bin/bash

# Database backup script
set -e

# Configuration
DB_HOST="postgres"
DB_PORT="5432"
DB_NAME="owncrm"
DB_USER="owncrm_user"
BACKUP_DIR="/backups"
DATE=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/owncrm_backup_${DATE}.sql"

# Create backup directory if it doesn't exist
mkdir -p "${BACKUP_DIR}"

echo "Starting database backup..."
echo "Date: $(date)"
echo "Host: ${DB_HOST}"
echo "Database: ${DB_NAME}"
echo "Backup file: ${BACKUP_FILE}"

# Create the backup
PGPASSWORD="${POSTGRES_PASSWORD}" pg_dump \
  --host="${DB_HOST}" \
  --port="${DB_PORT}" \
  --username="${DB_USER}" \
  --dbname="${DB_NAME}" \
  --no-password \
  --verbose \
  --clean \
  --if-exists \
  --create \
  --format=plain \
  > "${BACKUP_FILE}"

# Compress the backup
gzip "${BACKUP_FILE}"
COMPRESSED_FILE="${BACKUP_FILE}.gz"

echo "Backup completed successfully!"
echo "Compressed backup saved to: ${COMPRESSED_FILE}"
echo "Backup size: $(du -h "${COMPRESSED_FILE}" | cut -f1)"

# Keep only the last 30 backups
echo "Cleaning up old backups..."
find "${BACKUP_DIR}" -name "owncrm_backup_*.sql.gz" -mtime +30 -delete

echo "Backup process finished at $(date)"