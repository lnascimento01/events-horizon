<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'event_id',
    'guest_name',
    'guest_phone',
    'invite_token',
    'responder_phone',
    'last_accessed_at',
])]
class EventInvitation extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'last_accessed_at' => 'datetime',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function entries(): HasMany
    {
        return $this->hasMany(InvitationGuestEntry::class, 'event_invitation_id');
    }
}
