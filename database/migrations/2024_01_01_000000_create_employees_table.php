<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->string('epf_no')->index();
            $table->string('name')->index();
            $table->string('division');
            $table->string('nic')->nullable()->index();
            $table->boolean('is_removed')->default(false);
            $table->boolean('is_attended')->default(false);
            $table->boolean('is_winner')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};
