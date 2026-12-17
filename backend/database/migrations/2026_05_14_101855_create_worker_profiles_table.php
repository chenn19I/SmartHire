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
        Schema::create('worker_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->constrained()
                ->onDelete('cascade')
                ->unique(); // Pastikan user_id unik untuk satu profile
            $table->string('full_name', 100)->nullable();
            $table->string('username')->nullable();
            $table->char('phone_number', 13)->nullable();
            $table->date('date_of_birth')->nullable();
            $table->enum('gender', ['Male', 'Female'])->nullable();;
            $table->string('city', 50)->nullable();
            $table->string('country', 50)->nullable();
            $table->string('cv')->nullable();
            $table->text('bio')->nullable();
            $table->string('profile_photo', 255)->nullable();
            $table->string('linkedin_profile', 255)->nullable();
            $table->string('portofolio_url', 255)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('worker_profiles');
    }
};
