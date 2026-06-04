<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GuestEntryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'guest_name' => $this->guest_name,
            'guest_type' => $this->guest_type,
            'age_group' => $this->age_group,
            'child_age' => $this->child_age,
            'responder_phone' => $this->responder_phone,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
