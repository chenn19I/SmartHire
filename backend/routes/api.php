<?php

use App\Http\Controllers\ApplicationsController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\CompanyProfilesController;
use App\Http\Controllers\JobsController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\WorkerEducationsController;
use App\Http\Controllers\WorkerExperiencesController;
use App\Http\Controllers\WorkerProfilesController;
use App\Models\User;
use Illuminate\Auth\Events\Verified;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/* =========================
   AUTH
========================= */

Route::post('/login', [AuthController::class, 'login']);
Route::post('/users/new', [AuthController::class, 'register']);

Route::get('/login', function () {
    return response()->json(['message' => 'Unauthenticated.'], 401);
})->name('login');

/* =========================
   AUTH SANCTUM
========================= */

Route::middleware(['auth:sanctum'])->group(function () {

    /* =========================
       CURRENT USER & BOOTSTRAP
    ========================= */

    Route::get('/bootstrap', [AuthController::class, 'bootstrap']);
    Route::get('/me', fn (Request $r) => $r->user());
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    /* =========================
       AI CHATBOT
    ========================= */
    Route::post('/chat', [ChatController::class, 'chat']);

    /* =========================
       USERS
    ========================= */

    Route::get('/users/{id}', [UserController::class, 'show']);
    Route::put('/users/{id}', [UserController::class, 'update']);

    /* =========================
       JOBS — ALL LOGIN USER
    ========================= */

    Route::get('/jobs', [JobsController::class, 'index']);
    Route::get('/jobs/{id}', [JobsController::class, 'show']);

    /* =========================
       WORKER
    ========================= */

    Route::middleware(['is_worker'])->group(function () {
        Route::post('/worker/upload-cv', [WorkerProfilesController::class, 'uploadCv']);
        Route::delete('/worker/cv', [WorkerProfilesController::class, 'removeCv']);
        Route::post('/worker-profile/new', [WorkerProfilesController::class, 'store']);
        Route::get('/worker-profile', [WorkerProfilesController::class, 'show']);
        Route::get('/worker-profile/cv-feedback', [WorkerProfilesController::class, 'cvFeedback']);
        Route::post('/worker-profile', [WorkerProfilesController::class, 'update']);

        Route::get('/worker/experiences', [WorkerExperiencesController::class, 'index']);
        Route::post('/worker/experiences', [WorkerExperiencesController::class, 'store']);
        Route::put('/worker/experiences/{id}', [WorkerExperiencesController::class, 'update']);
        Route::delete('/worker/experiences/{id}', [WorkerExperiencesController::class, 'destroy']);

        Route::get('/worker/educations', [WorkerEducationsController::class, 'index']);
        Route::post('/worker/educations', [WorkerEducationsController::class, 'store']);
        Route::put('/worker/educations/{id}', [WorkerEducationsController::class, 'update']);
        Route::delete('/worker/educations/{id}', [WorkerEducationsController::class, 'destroy']);

        Route::post('/jobs/{id}/apply', [ApplicationsController::class, 'store']);
        Route::get('/worker/applications', [ApplicationsController::class, 'workerApplications']);
        Route::put('/applications/{id}/withdraw', [ApplicationsController::class, 'withdraw']);
    });

    /* =========================
       COMPANY
    ========================= */

    Route::middleware(['is_company'])->group(function () {
        Route::post('/company-profile/new', [CompanyProfilesController::class, 'store']);
        Route::get('/company-profile', [CompanyProfilesController::class, 'show']);
        Route::post('/company-profile', [CompanyProfilesController::class, 'update']);

        Route::post('/jobs/new', [JobsController::class, 'store']);
        Route::get('/myjobs', [JobsController::class, 'indexCompanyJobs']);
        Route::put('/jobs/{id}', [JobsController::class, 'update']);
        Route::patch('/jobs/{id}/status', [JobsController::class, 'updateStatus']);
        Route::delete('/jobs/{id}', [JobsController::class, 'destroy']);

        Route::get('/company/applications', [ApplicationsController::class, 'companyApplications']);
        Route::get('/applications', [ApplicationsController::class, 'index']);
        Route::put('/applications/bulk-status', [ApplicationsController::class, 'bulkUpdateStatus']);
        Route::get('/applications/{id}', [ApplicationsController::class, 'show']);
        Route::put('/applications/{id}/status', [ApplicationsController::class, 'updateStatus']);
        Route::put('/applications/{id}/status/screening', [ApplicationsController::class, 'screening']);
        Route::put('/applications/{id}/status/remove', [ApplicationsController::class, 'remove']);
        Route::put('/applications/{id}/status/hire', [ApplicationsController::class, 'hired']);
    });

    /* =========================
       NOTIFICATIONS
    ========================= */

    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/mark-all', [NotificationController::class, 'markAllRead']);
});

/* =========================
   VERIFY EMAIL
========================= */

Route::get('/email/verify/{id}/{hash}', function (Request $request) {
    $user = User::findOrFail($request->route('id'));

    if (!hash_equals(
        (string) $request->route('hash'),
        sha1($user->getEmailForVerification())
    )) {
        return response()->json(['message' => 'Link verifikasi tidak valid.'], 403);
    }

    if ($user->hasVerifiedEmail()) {
        return response()->json(['message' => 'Email sudah diverifikasi sebelumnya.']);
    }

    if ($user->markEmailAsVerified()) {
        event(new Verified($user));
    }

    return response()->json(['message' => 'Email berhasil diverifikasi!']);
})->middleware(['signed'])->name('verification.verify');

/* =========================
   RESEND EMAIL
========================= */

Route::post('/email/verification-notification', function (Request $request) {
    $request->user()->sendEmailVerificationNotification();
    return response()->json(['message' => 'Link verifikasi baru telah dikirim!']);
})->middleware(['auth:sanctum', 'throttle:6,1'])->name('verification.send');
