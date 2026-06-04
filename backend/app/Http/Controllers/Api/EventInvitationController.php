<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Event\StoreInvitationRequest;
use App\Http\Resources\EventInvitationResource;
use App\Models\Event;
use App\Models\EventInvitation;
use App\Services\InvitationLinkService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventInvitationController extends Controller
{
    public function __construct(
        private readonly InvitationLinkService $invitationLinks,
    ) {
    }

    public function store(StoreInvitationRequest $request, Event $event): JsonResponse
    {
        abort_unless($event->created_by === $request->user()->id, 404);

        $invitation = $event->invitations()->create([
            ...$request->validated(),
            'invite_token' => $this->invitationLinks->generateToken(),
        ]);

        $invitation->loadCount('entries');

        return response()->json([
            'message' => 'Convidado adicionado com sucesso.',
            'invitation' => new EventInvitationResource($invitation->load('event')),
        ], 201);
    }

    public function destroy(Request $request, EventInvitation $invitation): JsonResponse
    {
        abort_unless($invitation->event->created_by === $request->user()->id, 404);

        $invitation->delete();

        return response()->json([
            'message' => 'Convidado removido.',
        ]);
    }
}
