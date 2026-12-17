<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('worker_profiles', function (Blueprint $table) {
            $table->string('phone_number', 30)->nullable()->change();
        });

        Schema::table('company_profiles', function (Blueprint $table) {
            $table->string('phone_number', 30)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('worker_profiles', function (Blueprint $table) {
            $table->char('phone_number', 13)->nullable()->change();
        });

        Schema::table('company_profiles', function (Blueprint $table) {
            $table->char('phone_number', 13)->nullable()->change();
        });
    }
};
