# Local development image (also a starting point for the school server).
# FrankenPHP = PHP + Caddy web server in one container. https://frankenphp.dev (MIT)
FROM dunglas/frankenphp:1-php8.4

RUN apt-get update && apt-get install -y --no-install-recommends git unzip && rm -rf /var/lib/apt/lists/* \
    && install-php-extensions pdo_pgsql intl opcache zip
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# The whole repository is mounted at /app, so public/spiel -> ../../game resolves.
WORKDIR /app/server
ENV SERVER_ROOT=/app/server/public
