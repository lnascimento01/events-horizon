<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PublicInvitation\StoreGuestEntryRequest;
use App\Http\Requests\PublicInvitation\UpdateGuestEntryRequest;
use App\Http\Resources\GuestEntryResource;
use App\Models\EventInvitation;
use App\Models\InvitationGuestEntry;
use App\Support\BrazilPhone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicGuestEntryController extends Controller
{
    public function index(Request $request, string $token): JsonResponse
    {
        $invitation = $this->resolveInvitation($token, BrazilPhone::normalize((string) $request->query('phone')));

        return response()->json([
            'entries' => GuestEntryResource::collection($invitation->entries()->latest()->get()),
        ]);
    }

    public function store(StoreGuestEntryRequest $request, string $token): JsonResponse
    {
        $invitation = $this->resolveInvitation($token, $request->validated('phone'));

        $entry = $invitation->entries()->create([
            'responder_phone' => $request->validated('phone'),
            'guest_name' => $request->validated('guest_name'),
            'guest_type' => $request->validated('guest_type'),
            'age_group' => $request->validated('age_group'),
            'child_age' => $request->validated('age_group') === 'child'
                ? $request->validated('child_age')
                : null,
        ]);

        return response()->json([
            'message' => 'Nome salvo automaticamente.',
            'entry' => new GuestEntryResource($entry),
        ], 201);
    }

    public function update(UpdateGuestEntryRequest $request, string $token, InvitationGuestEntry $entry): JsonResponse
    {
        $invitation = $this->resolveInvitation($token, $request->validated('phone'));
        abort_unless($entry->event_invitation_id === $invitation->id, 404);

        $entry->update([
            'guest_name' => $request->validated('guest_name'),
            'guest_type' => $request->validated('guest_type'),
            'age_group' => $request->validated('age_group'),
            'child_age' => $request->validated('age_group') === 'child'
                ? $request->validated('child_age')
                : null,
        ]);

        return response()->json([
            'message' => 'Registro atualizado.',
            'entry' => new GuestEntryResource($entry->fresh()),
        ]);
    }

    public function destroy(Request $request, string $token, InvitationGuestEntry $entry): JsonResponse
    {
        $phone = BrazilPhone::normalize((string) $request->query('phone'));
        $invitation = $this->resolveInvitation($token, $phone);
        abort_unless($entry->event_invitation_id === $invitation->id, 404);

        $entry->delete();

        return response()->json([
            'message' => 'Nome removido da lista.',
        ]);
    }

    private function resolveInvitation(string $token, ?string $phone): EventInvitation
    {
        $invitation = EventInvitation::query()
            ->where('invite_token', $token)
            ->firstOrFail();

        abort_if(blank($phone) || $invitation->responder_phone !== $phone, 403, 'Telefone nao autorizado para este link.');

        return $invitation;
    }
}
