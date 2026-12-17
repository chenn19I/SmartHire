<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use App\Models\WorkerSkills;
use App\Models\WorkerExperiences;
use App\Models\WorkerEducations;
use App\Models\Applications;

class WorkerProfiles
extends Model
{
    protected $fillable = [

        'user_id',
        'full_name',
        'username',
        'phone_number',
        'date_of_birth',
        'gender',
        'city',
        'country',
        'cv',
        'cv_file',
        'bio',
        'profile_photo',
        'avatar',
        'linkedin_profile',
        'portofolio_url',
        'rekomendasi_utama',
        'model_confidence',
        'mae_score',
        'skills_ditemukan',

    ];

    protected $hidden = [

        'user_id',

    ];

    /* =========================
       RELATIONSHIP
    ========================= */

    public function user()
    {
        return $this->belongsTo(
            User::class
        );
    }

    public function workerSkills()
    {
        return $this->hasMany(
            WorkerSkills::class,
            'worker_profile_id'
        );
    }

    public function workerExperiences()
    {
        return $this->hasMany(
            WorkerExperiences::class,
            'worker_profile_id'
        );
    }

    public function workerEducations()
    {
        return $this->hasMany(
            WorkerEducations::class,
            'worker_profile_id'
        );
    }

    public function applications()
    {
        return $this->hasMany(
            Applications::class,
            'worker_profile_id'
        );
    }

    /* =========================
       ACCESSOR
    ========================= */

    public function getProfilePhotoUrlAttribute()
    {
        $photo = $this->profile_photo ?: $this->avatar;
        return $photo
            ? asset('storage/' . $photo)
            : null;
    }

    public function getCvUrlAttribute()
    {
        $cv = $this->cv_file ?: $this->cv;
        return $cv
            ? asset('storage/' . $cv)
            : null;
    }
}
