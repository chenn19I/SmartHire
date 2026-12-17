<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Jobs;

class JobRequirementTexts extends Model
{
    protected $fillable = ['job_id', 'requirement_text'];

    public function job() 
    {
        return $this->belongsTo(Jobs::class);
    }
}
