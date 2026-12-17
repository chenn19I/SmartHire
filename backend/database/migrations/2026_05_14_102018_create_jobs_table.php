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
        Schema::create('jobs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_profiles_id')
                ->constrained()
                ->onDelete('cascade');
            $table->string('job_title', 255)->required();
            $table->string('location', 255)->required();
            $table->enum('job_type', ['Full-time', 'Part-time', 'Internship'])->required();
            $table->enum('experience_level', ['Entry Level', 'Mid Level', 'Senior Level'])->required();
            $table->integer('salary')->required();
            $table->text('job_description')->required();
            $table->enum('status', ['Draft', 'Published', 'Closed'])->default('Draft');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('jobs');
    }
};
