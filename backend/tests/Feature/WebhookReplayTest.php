<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\User;
use App\Models\WebhookDelivery;
use App\Models\WebhookEndpoint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class WebhookReplayTest extends TestCase
{
    use RefreshDatabase;

    public function test_send_test_queues_delivery_and_replay_requeues(): void
    {
        Queue::fake();

        $merchant = Merchant::factory()->create();
        $user = User::factory()->create(['merchant_id' => $merchant->id]);
        Sanctum::actingAs($user);

        $endpoint = WebhookEndpoint::factory()->create(['merchant_id' => $merchant->id]);

        $test = $this->postJson("/api/v1/webhook-endpoints/{$endpoint->id}/test");
        $test->assertCreated()->assertJsonPath('data.event', 'payment.success');

        $delivery = WebhookDelivery::firstOrFail();

        $replay = $this->postJson("/api/v1/webhook-deliveries/{$delivery->event_id}/replay");
        $replay->assertOk()->assertJsonPath('data.status', 'queued');
    }

    public function test_replay_is_scoped_to_merchant(): void
    {
        $merchant = Merchant::factory()->create();
        $other = Merchant::factory()->create();
        $user = User::factory()->create(['merchant_id' => $merchant->id]);
        Sanctum::actingAs($user);

        $foreign = WebhookDelivery::factory()->create(['merchant_id' => $other->id]);

        $this->postJson("/api/v1/webhook-deliveries/{$foreign->event_id}/replay")->assertNotFound();
    }
}
