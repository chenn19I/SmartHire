<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/* =========================
   IMPORT
========================= */

use App\Models\User;
use App\Models\Jobs;

class CompanyProfiles extends Model
{
    protected $table =
        'company_profiles';

    protected $guarded = [];

    /* =========================
       USER
    ========================= */

    public function user()
    {
        return $this->belongsTo(
            User::class,
            'user_id'
        );
    }

    /* =========================
       JOBS
    ========================= */

    public function jobs()
    {
        return $this->hasMany(
            Jobs::class,
            'company_profiles_id'
        );
    }
}
