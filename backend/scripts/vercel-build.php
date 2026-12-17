<?php

/**
 * Executed by `composer run vercel` during Vercel builds.
 * Runs database migrations and idempotent seeding when a database is configured.
 */
if (!getenv('DB_URL') && getenv('DATABASE_URL_UNPOOLED')) {
    putenv('DB_URL=' . getenv('DATABASE_URL_UNPOOLED'));
}

$hasDb = getenv('DB_URL') || getenv('DATABASE_URL') || getenv('POSTGRES_URL') || getenv('DB_HOST');

if (!$hasDb) {
    fwrite(STDOUT, "[vercel-build] No database environment variable found; skipping migrate/seed.\n");
    exit(0);
}

$commands = [
    'php artisan migrate --force',
    'php artisan db:seed --force',
];

foreach ($commands as $cmd) {
    fwrite(STDOUT, "[vercel-build] Running: {$cmd}\n");
    passthru($cmd, $exitCode);
    if ($exitCode !== 0) {
        fwrite(STDERR, "[vercel-build] Command failed ({$exitCode}): {$cmd}\n");
        exit($exitCode);
    }
}
