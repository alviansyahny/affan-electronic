#!/bin/sh
# Dijalankan otomatis oleh image PostgreSQL hanya saat volume data masih kosong.
# Membuat satu role dan satu database per service (database per service).
set -e

: "${CORE_DB_PASSWORD:?CORE_DB_PASSWORD wajib diisi di .env}"
: "${TRACKING_DB_PASSWORD:?TRACKING_DB_PASSWORD wajib diisi di .env}"
: "${NOTIFICATION_DB_PASSWORD:?NOTIFICATION_DB_PASSWORD wajib diisi di .env}"

create_database() {
  db_user="$1"
  db_password="$2"
  db_name="$3"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres \
    -v db_user="$db_user" -v db_password="$db_password" -v db_name="$db_name" <<'EOSQL'
CREATE ROLE :"db_user" LOGIN PASSWORD :'db_password';
CREATE DATABASE :"db_name" OWNER :"db_user";
REVOKE ALL ON DATABASE :"db_name" FROM PUBLIC;
EOSQL
}

create_database affan_core "$CORE_DB_PASSWORD" affan_core
create_database affan_tracking "$TRACKING_DB_PASSWORD" affan_tracking
create_database affan_notification "$NOTIFICATION_DB_PASSWORD" affan_notification
