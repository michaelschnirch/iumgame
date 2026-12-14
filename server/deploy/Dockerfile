# Production image for the school server: game + server code baked in, no dev tools.
# Build from the repository root:  docker build -f server/deploy/Dockerfile -t bitania .
# Usually started with server/deploy/compose.yaml (see docs/BETRIEB.md).
FROM dunglas/frankenphp:1-php8.4 AS base

RUN install-php-extensions pdo_pgsql intl opcache zip \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY server/deploy/php.ini $PHP_INI_DIR/conf.d/zz-bitania.ini

ENV APP_ENV=prod \
    APP_DEBUG=0 \
    SERVER_ROOT=/app/server/public

WORKDIR /app/server

# Dependencies first (better layer cache), then the code.
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY server/composer.json server/composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction --no-progress

COPY server/ /app/server/
COPY game/ /app/game/
RUN rm -rf /app/server/tests /app/server/docker /app/server/var \
    && composer dump-autoload --no-dev --classmap-authoritative \
    && rm /usr/bin/composer \
    && mkdir -p var && chown -R www-data:www-data var

COPY server/deploy/entrypoint.sh /usr/local/bin/bitania-entrypoint
RUN chmod +x /usr/local/bin/bitania-entrypoint
ENTRYPOINT ["bitania-entrypoint"]
CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]
