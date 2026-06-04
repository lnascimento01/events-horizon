#!/usr/bin/env sh
set -e

if [ -f .env.docker ]; then
  cp .env.docker .env
elif [ ! -f .env ]; then
  cp .env.example .env
fi

mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache

echo "Waiting for database..."
until php -r '
    try {
        new PDO(
            sprintf(
                "mysql:host=%s;port=%s;dbname=%s",
                getenv("DB_HOST"),
                getenv("DB_PORT"),
                getenv("DB_DATABASE")
            ),
            getenv("DB_USERNAME"),
            getenv("DB_PASSWORD"),
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
    } catch (Throwable $exception) {
        fwrite(STDERR, $exception->getMessage() . PHP_EOL);
        exit(1);
    }
'; do
  sleep 2
done

php artisan migrate --force
php artisan db:seed --force
php artisan storage:link || true

exec php artisan serve --host=0.0.0.0 --port=8000
