<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invitation_guest_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_invitation_id')->constrained('event_invitations')->cascadeOnDelete();
            $table->string('responder_phone', 11);
            $table->string('guest_name');
            $table->string('guest_type');
            $table->string('age_group');
            $table->unsignedTinyInteger('child_age')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invitation_guest_entries');
    }
};
