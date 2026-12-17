<?php

namespace App\Models;

use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;
use Illuminate\Foundation\Auth\User as Authenticatable;

use App\Models\WorkerProfiles;
use App\Models\CompanyProfiles;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $fillable = [
        'username',
        'email',
        'password',
        'role',
        'email_notifications',
        'push_notifications',
        'public_profile',
    ];

    protected $casts = [
        'email_notifications' => 'boolean',
        'push_notifications' => 'boolean',
        'public_profile' => 'boolean',
    ];

    protected $hidden = [

        'password',

        'remember_token',

    ];

    /* =========================
       WORKER PROFILE
    ========================= */

    public function workerProfile()
    {
        return $this->hasOne(

            WorkerProfiles::class,

            'user_id'

        );
    }

    /* =========================
       COMPANY PROFILE
    ========================= */

    public function companyProfile()
    {
        return $this->hasOne(

            CompanyProfiles::class,

            'user_id'

        );
    }
}
