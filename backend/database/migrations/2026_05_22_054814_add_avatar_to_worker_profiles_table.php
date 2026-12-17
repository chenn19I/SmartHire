<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class
extends Migration
{
    public function up(): void
    {
        Schema::table(
            'worker_profiles',

            function (
                Blueprint $table
            ) {

                $table->string(
                    'avatar'
                )->nullable();

                $table->string(
                    'cv_file'
                )->nullable();

            }
        );
    }

    public function down(): void
    {
        Schema::table(
            'worker_profiles',

            function (
                Blueprint $table
            ) {

                $table->dropColumn(
                    'avatar'
                );

                $table->dropColumn(
                    'cv_file'
                );

            }
        );
    }
};
