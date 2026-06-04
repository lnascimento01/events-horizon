<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

#[Fillable([
    'created_by',
    'name',
    'event_type',
    'event_type_other',
    'organizer_phone',
    'event_date',
    'event_time',
    'invite_image_path',
    'invite_image_name',
])]
class Event extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'event_date' => 'date',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function invitations(): HasMany
    {
        return $this->hasMany(EventInvitation::class);
    }

    protected function inviteImageUrl(): Attribute
    {
        return Attribute::get(
            fn (): ?string => $this->invite_image_path
                ? (Storage::disk('public')->exists($this->invite_image_path)
                    ? Storage::disk('public')->url($this->invite_image_path)
                    : null)
                : null
        );
    }
}
