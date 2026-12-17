<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Illuminate\Auth\Events\Verified;

use App\Models\User;

use App\Http\Controllers\UserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\JobsController;
use App\Http\Controllers\ApplicationsController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\WorkerProfilesController;
use App\Http\Controllers\CompanyProfilesController;

// Route::middleware('auth:sanctum')->group(function () {

//     Route::post(

//         '/jobs/{jobId}/apply',

//         [ApplicationsController::class, 'store']

//     );

// });

Route::middleware([
    'auth:sanctum',
    'is_company'
])->group(function () {

    Route::get(

        '/company/applications',

        [
            ApplicationsController::class,
            'companyApplications'
        ]

    );

});

Route::middleware('auth:sanctum')
    ->post(

        '/worker/upload-cv',

        [WorkerProfilesController::class, 'uploadCv']

    );
/* =========================
   AUTH
========================= */

Route::post(
    '/login',
    [AuthController::class, 'login']
)->name('login');

Route::post(
    '/users/new',
    [AuthController::class, 'register']
);

/* =========================
   AUTH SANCTUM
========================= */

Route::middleware([
    'auth:sanctum'
])->group(function () {

    /* =========================
       CURRENT USER
    ========================= */

    Route::get(
        '/me',
        fn(Request $r) => $r->user()
    );

    Route::post(
        '/logout',
        [AuthController::class, 'logout']
    );

    /* =========================
       USERS
    ========================= */

    Route::get(
        '/users/{id}',
        [UserController::class, 'show']
    );

    Route::put(
        '/users/{id}',
        [UserController::class, 'update']
    );

    /* =========================
       JOBS
       ALL LOGIN USER
    ========================= */

    Route::get(
        '/jobs',
        [JobsController::class, 'index']
    );

    Route::get(
        '/jobs/{id}',
        [JobsController::class, 'show']
    );

    /* =========================
       WORKER
    ========================= */

    Route::middleware([
        'is_worker'
    ])->group(function () {

        /* PROFILE */

        Route::post(
            '/worker-profile/new',
            [WorkerProfilesController::class, 'store']
        );

        Route::get(
            '/worker-profile',
            [WorkerProfilesController::class, 'show']
        );

        Route::post(
            '/worker-profile',
            [WorkerProfilesController::class, 'update']
        );

        /* APPLY */

        Route::post(
            '/jobs/{id}/apply',
            [ApplicationsController::class, 'store']
        );

    });

    /* =========================
       COMPANY
    ========================= */

    Route::middleware([
        'is_company'
    ])->group(function () {

        /* PROFILE */

        Route::post(
            '/company-profile/new',
            [CompanyProfilesController::class, 'store']
        );

        Route::get(
            '/company-profile',
            [CompanyProfilesController::class, 'show']
        );

        Route::post(
            '/company-profile',
            [CompanyProfilesController::class, 'update']
        );

        /* JOBS */

        Route::post(
            '/jobs/new',
            [JobsController::class, 'store']
        );

        Route::get(
            '/myjobs',
            [JobsController::class, 'indexCompanyJobs']
        );

        Route::put(
            '/jobs/{id}',
            [JobsController::class, 'update']
        );

        Route::delete(
            '/jobs/{id}',
            [JobsController::class, 'destroy']
        );

        /* APPLICATIONS */

        Route::get(
            '/applications',
            [ApplicationsController::class, 'index']
        );

        Route::get(
            '/applications/{id}',
            [ApplicationsController::class, 'show']
        );

        Route::put(
            '/applications/{id}/status/screening',
            [ApplicationsController::class, 'screening']
        );

        Route::put(
            '/applications/{id}/status/remove',
            [ApplicationsController::class, 'remove']
        );

        Route::put(
            '/applications/{id}/status/hire',
            [ApplicationsController::class, 'hired']
        );

    });

    /* =========================
       NOTIFICATIONS
    ========================= */

    Route::get(
        '/notifications',
        [NotificationController::class, 'index']
    );

    Route::post(
        '/notifications/{id}/read',
        [NotificationController::class, 'markAsRead']
    );

    Route::post(
        '/notifications/mark-all',
        [NotificationController::class, 'markAllRead']
    );

});

/* =========================
   VERIFY EMAIL
========================= */

Route::get(
    '/email/verify/{id}/{hash}',

    function (Request $request) {

        $user = User::findOrFail(
            $request->route('id')
        );

        if (

            !hash_equals(

                (string)
                $request->route('hash'),

                sha1(
                    $user->getEmailForVerification()
                )

            )

        ) {

            return response()->json([

                'message' =>
                    'Link verifikasi tidak valid.'

            ], 403);

        }

        if (
            $user->hasVerifiedEmail()
        ) {

            return response()->json([

                'message' =>
                    'Email sudah diverifikasi sebelumnya.'

            ]);

        }

        if (
            $user->markEmailAsVerified()
        ) {

            event(
                new Verified($user)
            );

        }

        return response()->json([

            'message' =>
                'Email berhasil diverifikasi!'

        ]);

    }

)->middleware([
            'signed'
        ])->name('verification.verify');

/* =========================
   LOGIN ERROR
========================= */

Route::get(
    '/login',

    function () {

        return response()->json([

            'message' =>
                'Unauthenticated.'

        ], 401);

    }

)->name('login');

/* =========================
   RESEND EMAIL
========================= */

Route::post(

    '/email/verification-notification',

    function (Request $request) {

        $request
            ->user()
            ->sendEmailVerificationNotification();

        return response()->json([

            'message' =>
                'Link verifikasi baru telah dikirim!'

        ]);

    }

)->middleware([
            'auth:sanctum',
            'throttle:6,1'
        ])->name('verification.send');

        Route::middleware('auth:sanctum')->group(function () {

    Route::get(
        '/worker-profile',
        [WorkerProfilesController::class, 'show']
    );

    Route::post(
        '/worker-profile',
        [WorkerProfilesController::class, 'update']
    );

    Route::get(
        '/company-profile',
        [CompanyProfilesController::class, 'show']
    );

    Route::post(
        '/company-profile',
        [CompanyProfilesController::class, 'update']
    );

});
