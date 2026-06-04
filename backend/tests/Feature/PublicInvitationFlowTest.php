<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\EventInvitation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicInvitationFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_identify_and_add_names_to_their_list(): void
    {
        $user = User::factory()->create();
        $event = Event::create([
            'created_by' => $user->id,
            'name' => 'Guestlist Session',
            'organizer_phone' => '11999998888',
            'event_date' => '2026-11-10',
            'event_time' => '21:00',
        ]);

        $invitation = EventInvitation::create([
            'event_id' => $event->id,
            'guest_name' => 'Marina',
            'guest_phone' => '11988887777',
            'invite_token' => 'invite-token-test',
        ]);

        $identify = $this->postJson("/api/invitations/{$invitation->invite_token}/identify", [
            'phone' => '(11) 98888-7777',
        ]);

        $identify->assertOk()->assertJsonPath('invitation.guest_name', 'Marina');

        $storeEntry = $this->postJson("/api/invitations/{$invitation->invite_token}/entries", [
            'phone' => '11988887777',
            'guest_name' => 'Lucas',
            'guest_type' => 'associate',
            'age_group' => 'adult',
        ]);

        $storeEntry
            ->assertCreated()
            ->assertJsonPath('entry.guest_name', 'Lucas')
            ->assertJsonPath('entry.guest_type', 'associate');

        $this->assertDatabaseHas('invitation_guest_entries', [
            'event_invitation_id' => $invitation->id,
            'guest_name' => 'Lucas',
        ]);
    }
}
