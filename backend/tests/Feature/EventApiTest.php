<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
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

    public function test_event_invite_image_must_respect_the_default_upload_limit(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $response = $this->post('/api/events', [
            'name' => 'Sunset Members Night',
            'event_type' => 'festival',
            'organizer_phone' => '(11) 99999-8888',
            'event_date' => '2026-12-18',
            'event_time' => '22:30',
            'invite_image' => UploadedFile::fake()->image('invite.png')->size(6000),
        ], [
            'Accept' => 'application/json',
        ]);

        $response
            ->assertUnprocessable()
            ->assertJsonPath('errors.invite_image.0', 'Envie uma imagem de ate 5 MB para o convite.');
    }
}
