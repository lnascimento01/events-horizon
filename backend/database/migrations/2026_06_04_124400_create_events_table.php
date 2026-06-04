<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('name');
            $table->string('event_type')->nullable();
            $table->string('event_type_other')->nullable();
            $table->string('organizer_phone', 11);
            $table->date('event_date');
            $table->time('event_time')->nullable();
            $table->string('invite_image_path')->nullable();
            $table->string('invite_image_name')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
