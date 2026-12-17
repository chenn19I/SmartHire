<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('email_notifications')->default(true);
            $table->boolean('push_notifications')->default(true);
            $table->boolean('public_profile')->default(true);
        });

        Schema::table('applications', function (Blueprint $table) {
            $table->date('interview_date')->nullable();
            $table->string('interview_time', 20)->nullable();
            $table->text('interview_notes')->nullable();
        });

        Schema::table('worker_educations', function (Blueprint $table) {
            $table->string('degree', 50)->change();
        });

        Schema::table('worker_experiences', function (Blueprint $table) {
            $table->string('company_name', 120)->nullable()->change();
            $table->string('position', 120)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['email_notifications', 'push_notifications', 'public_profile']);
        });

        Schema::table('applications', function (Blueprint $table) {
            $table->dropColumn(['interview_date', 'interview_time', 'interview_notes']);
        });

        Schema::table('worker_educations', function (Blueprint $table) {
            $table->string('degree', 10)->change();
        });

        Schema::table('worker_experiences', function (Blueprint $table) {
            $table->string('company_name', 50)->nullable()->change();
            $table->string('position', 50)->nullable()->change();
        });
    }
};
