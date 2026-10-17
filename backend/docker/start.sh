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

# Safe to run on every start: only pending migrations apply.
php artisan migrate --force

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
