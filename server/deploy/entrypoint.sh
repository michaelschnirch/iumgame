#!/bin/sh
# Prepare the app on every start: wait for the database, apply migrations, warm the cache.
set -e
cd /app/server

if [ -z "$APP_SECRET" ] || [ "$APP_SECRET" = "change-me-in-env-local" ]; then
  echo "APP_SECRET is not set. Put a long random value into .env (see docs/BETRIEB.md)." >&2
  exit 1
fi

tries=0
until php bin/console dbal:run-sql "SELECT 1" >/dev/null 2>&1; do
  tries=$((tries + 1))
  if [ "$tries" -ge 30 ]; then
    echo "Database not reachable. Check DATABASE_URL." >&2
    exit 1
  fi
  sleep 2
done

php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration
php bin/console cache:clear
chown -R www-data:www-data var

exec docker-php-entrypoint "$@"
