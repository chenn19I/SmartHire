<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\WorkerProfiles;
use App\Models\Jobs;

class Applications extends Model
{
    protected $fillable = [
        'id',
        'worker_profile_id',
        'job_id',
        'status',
        'matching_score',
        'cv_snapshot',
        'applied_at',
        'reviewed_at',
        'interview_date',
        'interview_time',
        'interview_notes',
    ];

    // ✅ FIX: hapus worker_profile_id dari hidden
    // agar relasi workerProfile bisa di-load dengan benar
    protected $hidden = [];

    public function workerProfile()
    {
        return $this->belongsTo(
            WorkerProfiles::class,
            'worker_profile_id'
        );
    }

    public function job()
    {
        return $this->belongsTo(
            Jobs::class,
            'job_id'
        );
    }

    public function company()
    {
        return $this->belongsTo(CompanyProfiles::class, 'user_id');
    }
}
