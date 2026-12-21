# TrioPay API for Render (or any Docker host).
#
# One container runs everything the API needs: FrankenPHP serving public/,
# a queue worker (webhooks, disbursements, reports) and the scheduler
# (T+1 settlement, M-Pesa reconciliation). See docker/start.sh.
#
#   docker build -t triopay-api backend
#   docker run --env-file backend/.env -p 8080:8080 triopay-api

FROM dunglas/frankenphp:1-php8.4

# pdo_pgsql for Postgres (Supabase); pcntl lets queue:work stop cleanly on
# deploys; opcache for speed; intl, bcmath and zip for Laravel helpers.
RUN install-php-extensions pdo_pgsql pgsql pdo_sqlite sqlite3 pcntl opcache intl bcmath zip

# The image grants the binary cap_net_bind_service (for ports 80/443 without
# root). Hosts that forbid file capabilities, Render included, then refuse to
# exec it ("Operation not permitted", exit 126). We listen on $PORT (>1024),
# so drop the capability.
RUN (command -v setcap >/dev/null \
      || (apt-get update && apt-get install -y --no-install-recommends libcap2-bin \
          && rm -rf /var/lib/apt/lists/*)) \
    && setcap -r /usr/local/bin/frankenphp

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

ENV COMPOSER_ALLOW_SUPERUSER=1 \
    APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr

COPY docker/php.ini /usr/local/etc/php/conf.d/zz-triopay.ini

WORKDIR /app

# Dependencies first, so code changes don't reinstall them.
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

COPY . .
RUN composer dump-autoload --optimize --no-dev \
    && php artisan package:discover --ansi \
    && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views \
       storage/logs storage/app/private bootstrap/cache \
    && chmod -R ug+rwX storage bootstrap/cache \
    && chmod +x docker/start.sh

# Render sets PORT (10000 by default); 8080 when run elsewhere.
EXPOSE 8080

CMD ["/app/docker/start.sh"]
