<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $driver = DB::connection()->getDriverName();

        if ($driver === 'pgsql') {
            DB::statement("ALTER TABLE jobs DROP CONSTRAINT IF EXISTS jobs_experience_level_check");
            DB::statement("ALTER TABLE jobs ADD CONSTRAINT jobs_experience_level_check CHECK (experience_level::text = ANY (ARRAY['Fresh Graduate'::character varying, 'Entry Level'::character varying, 'Mid Level'::character varying, 'Senior Level'::character varying, 'Manajerial'::character varying]::text[]))");

            DB::statement("ALTER TABLE jobs DROP CONSTRAINT IF EXISTS jobs_job_type_check");
            DB::statement("ALTER TABLE jobs ADD CONSTRAINT jobs_job_type_check CHECK (job_type::text = ANY (ARRAY['Full-time'::character varying, 'Part-time'::character varying, 'Internship'::character varying, 'Freelance'::character varying, 'Kontrak'::character varying]::text[]))");
        } elseif ($driver === 'sqlite') {
            Schema::disableForeignKeyConstraints();
            DB::statement('PRAGMA legacy_alter_table = ON');
            Schema::rename('jobs', 'jobs_old');

            Schema::create('jobs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('company_profiles_id')->constrained()->onDelete('cascade');
                $table->string('job_title', 255);
                $table->string('location', 255);
                $table->enum('job_type', ['Full-time', 'Part-time', 'Internship', 'Freelance', 'Kontrak']);
                $table->enum('experience_level', ['Fresh Graduate', 'Entry Level', 'Mid Level', 'Senior Level', 'Manajerial']);
                $table->integer('salary');
                $table->text('job_description');
                $table->enum('status', ['Draft', 'Published', 'Closed'])->default('Draft');
                $table->string('kategori')->nullable();
                $table->timestamps();
            });

            DB::statement('INSERT INTO jobs (id, company_profiles_id, job_title, location, job_type, experience_level, salary, job_description, status, kategori, created_at, updated_at) SELECT id, company_profiles_id, job_title, location, job_type, experience_level, salary, job_description, status, kategori, created_at, updated_at FROM jobs_old');
            Schema::drop('jobs_old');
            DB::statement('PRAGMA legacy_alter_table = OFF');
            Schema::enableForeignKeyConstraints();
        } else {
            DB::statement("ALTER TABLE jobs MODIFY experience_level ENUM('Fresh Graduate', 'Entry Level', 'Mid Level', 'Senior Level', 'Manajerial') NOT NULL");
            DB::statement("ALTER TABLE jobs MODIFY job_type ENUM('Full-time', 'Part-time', 'Internship', 'Freelance', 'Kontrak') NOT NULL");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $driver = DB::connection()->getDriverName();

        if ($driver === 'pgsql') {
            DB::statement("ALTER TABLE jobs DROP CONSTRAINT IF EXISTS jobs_experience_level_check");
            DB::statement("ALTER TABLE jobs ADD CONSTRAINT jobs_experience_level_check CHECK (experience_level::text = ANY (ARRAY['Entry Level'::character varying, 'Mid Level'::character varying, 'Senior Level'::character varying]::text[]))");

            DB::statement("ALTER TABLE jobs DROP CONSTRAINT IF EXISTS jobs_job_type_check");
            DB::statement("ALTER TABLE jobs ADD CONSTRAINT jobs_job_type_check CHECK (job_type::text = ANY (ARRAY['Full-time'::character varying, 'Part-time'::character varying, 'Internship'::character varying]::text[]))");
        } elseif ($driver === 'sqlite') {
            Schema::disableForeignKeyConstraints();
            DB::statement('PRAGMA legacy_alter_table = ON');
            Schema::rename('jobs', 'jobs_old');

            Schema::create('jobs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('company_profiles_id')->constrained()->onDelete('cascade');
                $table->string('job_title', 255);
                $table->string('location', 255);
                $table->enum('job_type', ['Full-time', 'Part-time', 'Internship']);
                $table->enum('experience_level', ['Entry Level', 'Mid Level', 'Senior Level']);
                $table->integer('salary');
                $table->text('job_description');
                $table->enum('status', ['Draft', 'Published', 'Closed'])->default('Draft');
                $table->string('kategori')->nullable();
                $table->timestamps();
            });

            DB::statement('INSERT INTO jobs (id, company_profiles_id, job_title, location, job_type, experience_level, salary, job_description, status, kategori, created_at, updated_at) SELECT id, company_profiles_id, job_title, location, job_type, experience_level, salary, job_description, status, kategori, created_at, updated_at FROM jobs_old');
            Schema::drop('jobs_old');
            DB::statement('PRAGMA legacy_alter_table = OFF');
            Schema::enableForeignKeyConstraints();
        } else {
            DB::statement("ALTER TABLE jobs MODIFY experience_level ENUM('Entry Level', 'Mid Level', 'Senior Level') NOT NULL");
            DB::statement("ALTER TABLE jobs MODIFY job_type ENUM('Full-time', 'Part-time', 'Internship') NOT NULL");
        }
    }
};
