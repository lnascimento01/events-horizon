<?php

namespace App\Http\Resources;

use App\Services\InvitationLinkService;
use App\Support\BrazilPhone;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventInvitationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        /** @var InvitationLinkService $links */
        $links = app(InvitationLinkService::class);

        return [
            'id' => $this->id,
            'guest_name' => $this->guest_name,
            'guest_phone' => BrazilPhone::format($this->guest_phone),
            'guest_phone_raw' => $this->guest_phone,
            'invite_token' => $this->invite_token,
            'invite_url' => $links->invitationUrl($this->resource),
            'event_image_url' => $links->eventImageUrl($this->resource),
            'whatsapp_text' => $links->whatsappText($this->resource),
            'whatsapp_url' => $links->whatsappShareUrl($this->resource),
            'responder_phone' => BrazilPhone::format($this->responder_phone),
            'entries_count' => $this->whenCounted('entries', $this->entries_count),
            'last_accessed_at' => $this->last_accessed_at?->toIso8601String(),
            'entries' => GuestEntryResource::collection($this->whenLoaded('entries')),
        ];
    }
}
