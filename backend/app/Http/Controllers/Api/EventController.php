<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Event\StoreEventRequest;
use App\Http\Requests\Event\UpdateEventRequest;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class EventController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $events = $request->user()
            ->events()
            ->withCount('invitations')
            ->with(['invitations' => fn ($query) => $query->withCount('entries')])
            ->orderBy('event_date')
            ->orderBy('event_time')
            ->get();

        $nextEvent = $events
            ->filter(function (Event $event): bool {
                if (! $event->event_date) {
                    return false;
                }

                return Carbon::parse(
                    $event->event_date->format('Y-m-d').' '.($event->event_time ?: '00:00:00')
                )->isFuture();
            })
            ->sortBy(fn (Event $event) => $event->event_date->format('Y-m-d').' '.($event->event_time ?: '00:00:00'))
            ->first();

        return response()->json([
            'events' => EventResource::collection($events),
            'next_event' => $nextEvent ? new EventResource($nextEvent) : null,
            'event_types' => config('event-types'),
        ]);
    }

    public function store(StoreEventRequest $request): JsonResponse
    {
        $payload = $request->safe()->except(['invite_image']);
        $payload['created_by'] = $request->user()->id;

        if ($request->hasFile('invite_image')) {
            $payload['invite_image_path'] = $request->file('invite_image')->store('invitations', 'public');
            $payload['invite_image_name'] = $request->file('invite_image')->getClientOriginalName();
        }

        $event = Event::create($payload)->loadCount('invitations');

        return response()->json([
            'message' => 'Evento criado com sucesso.',
            'event' => new EventResource($event),
        ], 201);
    }

    public function show(Request $request, Event $event): JsonResponse
    {
        abort_unless($event->created_by === $request->user()->id, 404);

        $event->load([
            'invitations' => fn ($query) => $query->withCount('entries')->latest(),
        ])->loadCount('invitations');

        return response()->json([
            'event' => new EventResource($event),
        ]);
    }

    public function update(UpdateEventRequest $request, Event $event): JsonResponse
    {
        abort_unless($event->created_by === $request->user()->id, 404);

        $payload = $request->safe()->except(['invite_image']);

        if ($request->hasFile('invite_image')) {
            if ($event->invite_image_path) {
                Storage::disk('public')->delete($event->invite_image_path);
            }

            $payload['invite_image_path'] = $request->file('invite_image')->store('invitations', 'public');
            $payload['invite_image_name'] = $request->file('invite_image')->getClientOriginalName();
        }

        $event->update($payload);

        return response()->json([
            'message' => 'Evento atualizado.',
            'event' => new EventResource($event->fresh()->loadCount('invitations')),
        ]);
    }

    public function destroy(Request $request, Event $event): JsonResponse
    {
        abort_unless($event->created_by === $request->user()->id, 404);

        if ($event->invite_image_path) {
            Storage::disk('public')->delete($event->invite_image_path);
        }

        $event->delete();

        return response()->json([
            'message' => 'Evento removido.',
        ]);
    }

    public function manage(Request $request, Event $event): JsonResponse
    {
        abort_unless($event->created_by === $request->user()->id, 404);

        $event->load([
            'invitations' => fn ($query) => $query
                ->withCount('entries')
                ->with(['entries' => fn ($entries) => $entries->latest()])
                ->latest(),
        ])->loadCount('invitations');

        return response()->json([
            'event' => new EventResource($event),
            'stats' => [
                'invitees' => $event->invitations->count(),
                'confirmed_names' => $event->invitations->sum(fn ($invitation) => $invitation->entries->count()),
                'associated' => $event->invitations->sum(fn ($invitation) => $invitation->entries->where('guest_type', 'associate')->count()),
                'children' => $event->invitations->sum(fn ($invitation) => $invitation->entries->where('age_group', 'child')->count()),
            ],
        ]);
    }
}
