<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Jobs;
use App\Models\Skills;

class JobSkills extends Model
{
    protected $fillable = ['job_id', 'skill_id'];

    public function job() 
    {
        return $this->belongsTo(Jobs::class);
    }

    public function skill() 
    {
        return $this->belongsTo(Skills::class);
    }
}
