<?php

use App\Services\AiService;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Fallback file server for public storage uploads (works on Windows without symlink privileges and Vercel DB storage)
Route::get('/storage/{path}', function (string $path) {
    if (str_contains($path, '..')) {
        abort(404);
    }

    $baseDir = realpath(storage_path('app/public'));
    $fullPath = $baseDir ? realpath($baseDir . DIRECTORY_SEPARATOR . $path) : false;

    if ($baseDir && $fullPath && str_starts_with($fullPath, $baseDir . DIRECTORY_SEPARATOR) && is_file($fullPath)) {
        return response()->file($fullPath);
    }

    $stored = AiService::readStoredFileWithMeta($path);
    if (!$stored) {
        abort(404);
    }

    return response($stored['content'], 200, [
        'Content-Type' => $stored['mime_type'],
        'Cache-Control' => 'public, max-age=86400, s-maxage=86400',
    ]);
})->where('path', '.*');
