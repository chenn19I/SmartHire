<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\WorkerProfiles;

class WorkerSkills extends Model
{
    protected $fillable = [
        'skill_id',
        'worker_profile_id',
        'level',
        'years_of_experience',
    ];

    protected $hidden = [
        'worker_profile_id',
    ];

    public function workerProfile() 
    {
        return $this->belongsTo(WorkerProfiles::class, 'worker_profile_id');
    }

    public function skill() 
    {
        return $this->belongsTo(Skills::class);
    }
}
