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
        Schema::create('company_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->constrained()
                ->onDelete('cascade')
                ->unique(); // Pastikan user_id unik untuk satu profile
            $table->string('pic_name', 100)->nullable();
            $table->string('username')->nullable()->unique();
            $table->string('company_name', 100)->nullable();
            $table->char('phone_number', 13)->nullable();
            $table->string('company_website', 255)->nullable();
            $table->integer('company_size')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('company_profiles');
    }
};
