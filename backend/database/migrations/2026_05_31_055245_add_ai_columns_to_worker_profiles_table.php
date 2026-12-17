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
        Schema::table('worker_profiles', function (Blueprint $table) {
            $table->string('rekomendasi_utama')->nullable();
            $table->string('model_confidence')->nullable();
            $table->decimal('mae_score', 8, 4)->nullable();
            $table->integer('skills_ditemukan')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('worker_profiles', function (Blueprint $table) {
            $table->dropColumn([
                'rekomendasi_utama',
                'model_confidence',
                'mae_score',
                'skills_ditemukan',
            ]);
        });
    }
};
