<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/* =========================
   IMPORT MODEL
========================= */

use App\Models\CompanyProfiles;
use App\Models\Skills;
use App\Models\JobRequirementTexts;

class Jobs extends Model
{
    protected $table = 'jobs';

    protected $guarded = [];

    /* =========================
       COMPANY PROFILE
    ========================= */

    public function companyProfile()
    {
        return $this->belongsTo(
            CompanyProfiles::class,
            'company_profiles_id'
        );
    }

    /* =========================
       SKILLS
    ========================= */

    public function skills()
    {
        return $this->belongsToMany(
            Skills::class,
            'job_skills',
            'job_id',
            'skill_id'
        );
    }

    /* =========================
       REQUIREMENTS
    ========================= */

    public function requirements()
    {
        return $this->hasMany(
            JobRequirementTexts::class,
            'job_id'
        );
    }
}
