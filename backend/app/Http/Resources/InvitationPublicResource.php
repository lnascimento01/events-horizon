<?php

namespace App\Http\Resources;

use App\Support\BrazilPhone;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InvitationPublicResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'token' => $this->invite_token,
            'guest_name' => $this->guest_name,
            'guest_phone' => BrazilPhone::format($this->guest_phone),
            'responder_phone' => BrazilPhone::format($this->responder_phone),
            'requires_phone' => blank($this->responder_phone),
            'event' => [
                'name' => $this->event->name,
                'event_date' => $this->event->event_date?->format('Y-m-d'),
                'event_time' => $this->event->event_time ? substr($this->event->event_time, 0, 5) : null,
                'starts_at_formatted' => $this->event->event_date
                    ? $this->event->event_date->format('d/m/Y').($this->event->event_time ? ' as '.substr($this->event->event_time, 0, 5) : '')
                    : null,
                'event_type_label' => $this->event->event_type === 'outro'
                    ? ($this->event->event_type_other ?: 'Outro')
                    : (config('event-types.'.$this->event->event_type.'.label') ?? 'Sem categoria'),
                'invite_image_url' => $this->event->invite_image_url,
            ],
            'entries' => GuestEntryResource::collection($this->whenLoaded('entries')),
        ];
    }
}
