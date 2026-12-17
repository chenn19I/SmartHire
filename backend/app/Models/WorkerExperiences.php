<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WorkerExperiences extends Model
{
    protected $fillable = [
        'worker_profile_id',
        'company_name',
        'position',
        'start_date',
        'end_date',
        'is_current',
        'description',
    ];

    protected $casts = [
        'is_current' => 'boolean',
    ];

    protected $hidden = [
        'worker_profile_id',
    ];

    public function workerProfile()
    {
        return $this->belongsTo(WorkerProfiles::class, 'worker_profile_id');
    }
}
