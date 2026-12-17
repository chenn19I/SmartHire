<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('worker_educations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('worker_profile_id')
                ->constrained()
                ->onDelete('cascade');
            $table->string('institution', 100);
            $table->string('degree', 10); // S1, S2, Diploma
            $table->string('field_of_study', 100); // Jurusan atau program studi
            $table->year('start_year'); 
            $table->year('end_year'); 
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('worker_educations');
    }
};
