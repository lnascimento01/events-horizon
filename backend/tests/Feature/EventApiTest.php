<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EventApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_create_an_event(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/events', [
            'name' => 'Sunset Members Night',
            'event_type' => 'festival',
            'organizer_phone' => '(11) 99999-8888',
            'event_date' => '2026-12-18',
            'event_time' => '22:30',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('event.name', 'Sunset Members Night')
            ->assertJsonPath('event.event_type', 'festival');

        $this->assertDatabaseHas('events', [
            'name' => 'Sunset Members Night',
            'created_by' => $user->id,
        ]);
    }
}
