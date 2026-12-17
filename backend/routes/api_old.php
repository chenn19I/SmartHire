<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\WorkerProfilesController;
use Illuminate\Http\Request;
use App\Http\Controllers\CompanyProfilesController;
use App\Http\Controllers\NotificationController;
// use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Auth\Events\Verified;
use App\Models\User;
use App\Http\Controllers\JobsController;
use App\Http\Controllers\ApplicationsController;

// LOGIN ROUTING
Route::post('/login', [AuthController::class, 'login'])->name('login');
Route::middleware('auth:sanctum')->get('/me', fn (Request $r) => $r->user());

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/index', fn () => 'OK');
});

// USERS ROUTING
Route::post('/users/new', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    // USERS ROUTING
    Route::get('/users/{id}', [UserController::class, 'show']);
    Route::put('/users/{id}', [UserController::class, 'update']);

    Route::middleware('is_worker')->group(function () {
        // WORKER PROFILE ROUTING
        Route::post('/worker-profile/new', [WorkerProfilesController::class, 'store']);
        Route::get('/worker-profile', [WorkerProfilesController::class, 'show']);
        Route::post('/worker-profile', [WorkerProfilesController::class, 'update']);

        // JOBS ROUTING
        Route::get('/jobs', [JobsController::class, 'index']);
        Route::get('/jobs/{id}', [JobsController::class, 'show']);

        // APPLICATIONS ROUTING
        Route::post('/jobs/{id}/apply', [ApplicationsController::class, 'store']);
    });

    Route::middleware('is_company')->group(function () {
        // COMPANY PROFILE ROUTING
        Route::post('/company-profile/new', [CompanyProfilesController::class, 'store']);
        Route::get('/company-profile', [CompanyProfilesController::class, 'show']);
        Route::post('/company-profile', [CompanyProfilesController::class, 'update']);

        // JOBS ROUTING
        Route::post('/jobs/new', [JobsController::class, 'store']);
        Route::get('/myjobs', [JobsController::class, 'indexCompanyJobs']);
        Route::get('/jobs/{id}', [JobsController::class, 'show']);
        Route::put('/jobs/{id}', [JobsController::class, 'update']);
        Route::delete('/jobs/{id}', [JobsController::class, 'destroy']);

        // APPLICATIONS ROUTING
        Route::get('/applications', [ApplicationsController::class, 'index']);
        Route::put('/applications/{id}/status/screening', [ApplicationsController::class, 'screening']);
        Route::put('/applications/{id}/status/remove', [ApplicationsController::class, 'remove']);
        Route::put('/applications/{id}/status/hire', [ApplicationsController::class, 'hired']);
        Route::get('/applications/{id}', [ApplicationsController::class, 'show']);
    });

    // Route Logout
    Route::post('/logout', [AuthController::class, 'logout']);

    // ROUTE NOTIFICATIONS
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/mark-all', [NotificationController::class, 'markAllRead']);
});

// Endpoint yang dipanggil oleh Frontend setelah user klik link di email
// Route::get('/email/verify/{id}/{hash}', function (EmailVerificationRequest $request) {
//     $request->fulfill();

//     return response()->json(['message' => 'Email berhasil diverifikasi!']);
// })->middleware(['auth:sanctum', 'signed'])->name('verification.verify');

// Endpoint yang dipanggil dari link email (SEMENTARA TANPA auth:sanctum karena user belum login saat klik link)
Route::get('/email/verify/{id}/{hash}', function (Request $request) {
    // 1. Cari user berdasarkan ID dari URL
    $user = User::findOrFail($request->route('id'));

    // 2. Validasi hash (keamanan agar link tidak dimanipulasi)
    if (!hash_equals((string) $request->route('hash'), sha1($user->getEmailForVerification()))) {
        return response()->json(['message' => 'Link verifikasi tidak valid.'], 403);
    }

    // 3. Cek apakah sudah diverifikasi
    if ($user->hasVerifiedEmail()) {
        return response()->json(['message' => 'Email sudah diverifikasi sebelumnya.']);
    }

    // 4. Proses verifikasi
    if ($user->markEmailAsVerified()) {
        event(new Verified($user));
    }

    return response()->json(['message' => 'Email berhasil diverifikasi!']);
})->middleware(['signed'])->name('verification.verify');

Route::get('/login', function () {
    return response()->json(['message' => 'Unauthenticated atau Email belum diverifikasi.'], 401);
})->name('login');

// Endpoint untuk kirim ulang email verifikasi (Resend)
Route::post('/email/verification-notification', function (Request $request) {
    $request->user()->sendEmailVerificationNotification();

    return response()->json(['message' => 'Link verifikasi baru telah dikirim!']);
})->middleware(['auth:sanctum', 'throttle:6,1'])->name('verification.send');
