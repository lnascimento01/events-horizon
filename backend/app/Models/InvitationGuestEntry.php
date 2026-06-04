<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'event_invitation_id',
    'responder_phone',
    'guest_name',
    'guest_type',
    'age_group',
    'child_age',
])]
class InvitationGuestEntry extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'child_age' => 'integer',
        ];
    }

    public function invitation(): BelongsTo
    {
        return $this->belongsTo(EventInvitation::class, 'event_invitation_id');
    }
}
