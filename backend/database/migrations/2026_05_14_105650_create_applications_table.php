<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('worker_profile_id')
                ->constrained()
                ->onDelete('cascade');
            $table->foreignId('job_id')
                ->constrained()
                ->onDelete('cascade');
            $table->enum('status', ['Applied', 'Screening', 'Interview', 'Test', 'Rejected', 'Hired', 'Offered', 'Withdrawn'])->default('Applied');
            $table->integer('matching_score')->nullable();
            $table->string('cv_snapshot')->nullable();
            $table->dateTime('applied_at')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->dateTime('reviewed_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
