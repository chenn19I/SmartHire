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
        Schema::create('worker_skills', function (Blueprint $table) {
            $table->id();
            $table->foreignId('worker_profile_id')
                ->constrained()
                ->onDelete('cascade');
            $table->foreignId('skill_id')
                ->constrained()
                ->onDelete('cascade');
            $table->enum('level', ['Beginner', 'Intermediate', 'Advanced', 'Expert']);
            $table->integer('years_of_experience');
            $table->timestamps();
        });
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('worker_skills');
    }
};
