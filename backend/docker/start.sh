#!/bin/sh
# Container entrypoint: migrate, then run the queue worker and scheduler in
# the background and FrankenPHP in the foreground. If the web server exits,
# the container exits and the host restarts it.
set -e

cd /app

# Settings come from the host's environment (Render's dashboard), so cache
# them now, at start, rather than at build time.
php artisan config:cache
php artisan route:cache
php artisan view:cache

# The default database is a local SQLite file; make sure it exists before
# migrations run. When DB_CONNECTION points at Postgres/MySQL this is skipped.
if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
  db_path="${DB_DATABASE:-database/database.sqlite}"
  if [ "$db_path" != ":memory:" ]; then
    mkdir -p "$(dirname "$db_path")"
    [ -f "$db_path" ] || touch "$db_path"
  fi
fi

# Safe to run on every start: only pending migrations apply.
php artisan migrate --force

# Idempotent: creates or refreshes the fixed test admin/client accounts.
php artisan db:seed --class=TestAccountsSeeder --force

# Idempotent: creates the ICOLINK internet packages if they are missing.
php artisan db:seed --class=InternetPackageSeeder --force

# Keep a worker alive: --max-time recycles it hourly so memory stays flat.
(
  while true; do
    php artisan queue:work --tries=3 --backoff=10 --max-time=3600 || true
    sleep 2
  done
) &

# The scheduler (routes/console.php), ticking every minute in-process.
(
  while true; do
    php artisan schedule:work || true
    sleep 2
  done
) &

exec frankenphp php-server --root public/ --listen ":${PORT:-8080}"
