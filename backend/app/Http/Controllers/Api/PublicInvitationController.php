<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PublicInvitation\IdentifyInvitationRequest;
use App\Http\Resources\InvitationPublicResource;
use App\Models\EventInvitation;
use Illuminate\Http\JsonResponse;

class PublicInvitationController extends Controller
{
    public function show(string $token): JsonResponse
    {
        $invitation = EventInvitation::query()
            ->where('invite_token', $token)
            ->with('event')
            ->firstOrFail();

        return response()->json([
            'invitation' => new InvitationPublicResource($invitation),
        ]);
    }

    public function identify(IdentifyInvitationRequest $request, string $token): JsonResponse
    {
        $invitation = EventInvitation::query()
            ->where('invite_token', $token)
            ->with(['event', 'entries' => fn ($query) => $query->latest()])
            ->firstOrFail();

        $phone = $request->validated('phone');

        if ($invitation->responder_phone && $invitation->responder_phone !== $phone) {
            return response()->json([
                'message' => 'Este link ja foi associado a outro numero de telefone.',
                'errors' => [
                    'phone' => ['Este link ja foi associado a outro numero de telefone.'],
                ],
            ], 422);
        }

        $invitation->forceFill([
            'responder_phone' => $phone,
            'last_accessed_at' => now(),
        ])->save();

        return response()->json([
            'message' => 'Telefone validado com sucesso.',
            'invitation' => new InvitationPublicResource($invitation->fresh(['event', 'entries'])),
        ]);
    }
}
