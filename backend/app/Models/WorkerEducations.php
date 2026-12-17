<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WorkerEducations extends Model
{
    protected $fillable = [
        'worker_profile_id',
        'institution',
        'degree',
        'field_of_study',
        'start_year',
        'end_year',
    ];

    protected $hidden = [
        'worker_profile_id',
    ];

    public function workerProfile()
    {
        return $this->belongsTo(WorkerProfiles::class, 'worker_profile_id');
    }
}
