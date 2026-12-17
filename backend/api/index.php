<?php

// Ensure writable /tmp cache and storage directories exist on Vercel serverless runtime
foreach ([
    '/tmp/storage/app/public',
    '/tmp/storage/app/private',
    '/tmp/storage/framework/cache/data',
    '/tmp/storage/framework/sessions',
    '/tmp/storage/framework/views',
    '/tmp/storage/logs',
] as $dir) {
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
}

// Set cache paths to /tmp since Vercel's /var/task is read-only
// and the built cache contains wrong absolute paths
$_SERVER['APP_SERVICES_CACHE'] = $_ENV['APP_SERVICES_CACHE'] = '/tmp/services.php';
$_SERVER['APP_PACKAGES_CACHE'] = $_ENV['APP_PACKAGES_CACHE'] = '/tmp/packages.php';
$_SERVER['APP_CONFIG_CACHE'] = $_ENV['APP_CONFIG_CACHE'] = '/tmp/config.php';
$_SERVER['APP_ROUTES_CACHE'] = $_ENV['APP_ROUTES_CACHE'] = '/tmp/routes.php';
$_SERVER['VIEW_COMPILED_PATH'] = $_ENV['VIEW_COMPILED_PATH'] = '/tmp/storage/framework/views';

// Fix routing: Tell Laravel we are running from root, not the /api subfolder
$_SERVER['SCRIPT_NAME'] = '/index.php';

// Forward Vercel requests to normal index.php
require __DIR__ . '/../public/index.php';
