#!/bin/sh
# Run this on the server after deploying to create any missing ICOLINK packages.
set -e

cd "$(dirname "$0")"

php artisan migrate --force
php artisan db:seed --class=InternetPackageSeeder --force
