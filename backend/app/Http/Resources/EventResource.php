<?php

namespace App\Http\Resources;

use App\Support\BrazilPhone;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $eventType = $this->event_type ? config('event-types.'.$this->event_type) : null;
        $entriesCount = $this->relationLoaded('invitations')
            ? $this->invitations->sum(fn ($invitation) => $invitation->relationLoaded('entries') ? $invitation->entries->count() : $invitation->entries_count ?? 0)
            : null;
        $schedule = $this->event_date
            ? Carbon::parse($this->event_date->format('Y-m-d').' '.($this->event_time ?: '00:00:00'))
            : null;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'event_type' => $this->event_type,
            'event_type_label' => $this->event_type === 'outro'
                ? ($this->event_type_other ?: ($eventType['label'] ?? 'Outro'))
                : ($eventType['label'] ?? 'Sem categoria'),
            'event_type_other' => $this->event_type_other,
            'event_type_accent' => $eventType['accent'] ?? '#ff4fd8',
            'organizer_phone' => BrazilPhone::format($this->organizer_phone),
            'organizer_phone_raw' => $this->organizer_phone,
            'event_date' => $this->event_date?->format('Y-m-d'),
            'event_time' => $this->event_time ? substr($this->event_time, 0, 5) : null,
            'starts_at' => $schedule?->toIso8601String(),
            'starts_at_formatted' => $this->event_date
                ? $this->event_date->format('d/m/Y').($this->event_time ? ' as '.substr($this->event_time, 0, 5) : '')
                : null,
            'invite_image_url' => $this->invite_image_url,
            'invite_image_name' => $this->invite_image_name,
            'invitations_count' => $this->whenCounted('invitations', $this->invitations_count),
            'guest_entries_count' => $entriesCount,
            'invitations' => EventInvitationResource::collection($this->whenLoaded('invitations')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
