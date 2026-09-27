<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_creates_merchant_user_and_token(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'first_name' => 'Grace',
            'last_name' => 'Wanjiru',
            'email' => 'grace@example.co.ke',
            'password' => 'supersecretpassword',
            'country' => 'KE',
            'trading_name' => 'Duka Fresh',
            'phone' => '+254712345678',
            'business_type' => 'starter',
            'is_developer' => false,
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.email', 'grace@example.co.ke')
            ->assertJsonStructure(['user', 'token']);

        $this->assertDatabaseHas('merchants', ['trading_name' => 'Duka Fresh', 'phone' => '+254712345678']);
        $this->assertDatabaseHas('compliance_profiles', ['status' => 'draft', 'business_type' => 'starter']);
        $this->assertDatabaseHas('users', ['email' => 'grace@example.co.ke', 'is_developer' => false]);
    }

    public function test_login_me_and_logout_flow(): void
    {
        $merchant = Merchant::factory()->create();
        User::factory()->create([
            'email' => 'owner@example.co.ke',
            'merchant_id' => $merchant->id,
            'role' => 'admin',
        ]);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'owner@example.co.ke',
            'password' => 'password',
        ]);

        $login->assertOk()->assertJsonStructure(['user', 'token']);
        $token = $login->json('token');

        $this->withToken($token)->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'owner@example.co.ke');

        $this->withToken($token)->postJson('/api/v1/auth/logout')->assertOk();

        // Guards memoize the user per app instance in tests; forget them so
        // the next request revalidates the (now revoked) token like production.
        auth()->forgetGuards();

        $this->withToken($token)->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    public function test_login_rejects_bad_credentials(): void
    {
        $this->postJson('/api/v1/auth/login', [
            'email' => 'nobody@example.co.ke',
            'password' => 'wrongpassword123',
        ])->assertUnauthorized();
    }
}
