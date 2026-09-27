<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusinessManagementTest extends TestCase
{
    use RefreshDatabase;

    private function user(array $attributes = []): User
    {
        $merchant = Merchant::factory()->create();

        return User::factory()->create(array_merge([
            'name' => 'Grace Wanjiru',
            'email' => 'owner@example.co.ke',
            'password' => 'correct-horse-battery-staple',
            'merchant_id' => $merchant->id,
            'role' => 'admin',
        ], $attributes));
    }

    private function secondBusiness(User $user): User
    {
        $merchant = Merchant::factory()->create();

        return User::factory()->create([
            'name' => $user->name,
            'email' => $user->email,
            'password' => 'correct-horse-battery-staple',
            'merchant_id' => $merchant->id,
            'role' => 'admin',
        ]);
    }

    public function test_single_business_login_is_unchanged(): void
    {
        $user = $this->user();

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'owner@example.co.ke',
            'password' => 'correct-horse-battery-staple',
        ]);

        $response->assertOk()->assertJsonPath('two_factor_required', false);
        $this->assertNotEmpty($response->json('token'));
        $this->assertSame($user->id, $response->json('user.id'));
    }

    public function test_login_with_several_businesses_asks_which_one(): void
    {
        $user = $this->user();
        $other = $this->secondBusiness($user);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'owner@example.co.ke',
            'password' => 'correct-horse-battery-staple',
        ]);

        $response->assertConflict()->assertJsonPath('multiple_businesses', true);

        $ids = collect($response->json('businesses'))->pluck('merchant_id')->all();
        $this->assertContains($user->merchant->public_id, $ids);
        $this->assertContains($other->merchant->public_id, $ids);
        $this->assertEmpty($response->json('token'));
    }

    public function test_login_hint_signs_into_the_chosen_business(): void
    {
        $user = $this->user();
        $other = $this->secondBusiness($user);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'owner@example.co.ke',
            'password' => 'correct-horse-battery-staple',
            'merchant_id' => $other->merchant->public_id,
        ]);

        $response->assertOk();
        $this->assertSame($other->id, $response->json('user.id'));
        $this->assertSame($other->merchant->public_id, $response->json('user.merchant.id'));
    }

    public function test_login_hint_for_unknown_business_fails(): void
    {
        $this->user();

        $this->postJson('/api/v1/auth/login', [
            'email' => 'owner@example.co.ke',
            'password' => 'correct-horse-battery-staple',
            'merchant_id' => 'mch_nope01',
        ])->assertUnauthorized();
    }

    public function test_user_can_add_another_business_with_the_same_email(): void
    {
        $user = $this->user();

        $response = $this->actingAs($user)->postJson('/api/v1/auth/businesses', [
            'trading_name' => 'Second Shop',
            'country' => 'KE',
            'password' => 'correct-horse-battery-staple',
        ]);

        $response->assertCreated();
        $this->assertSame('Second Shop', $response->json('merchant.trading_name'));
        $this->assertNotEmpty($response->json('token'));
        $this->assertSame($user->email, $response->json('user.email'));

        $this->assertDatabaseHas('merchants', ['trading_name' => 'Second Shop']);
        $this->assertSame(2, User::where('email', 'owner@example.co.ke')->count());
    }

    public function test_adding_a_business_needs_the_current_password(): void
    {
        $user = $this->user();

        $this->actingAs($user)->postJson('/api/v1/auth/businesses', [
            'trading_name' => 'Second Shop',
            'country' => 'KE',
            'password' => 'not-the-password',
        ])->assertUnprocessable();

        $this->assertSame(1, User::where('email', 'owner@example.co.ke')->count());
    }

    public function test_user_can_list_and_switch_businesses(): void
    {
        $user = $this->user();
        $other = $this->secondBusiness($user);

        $list = $this->actingAs($user)->getJson('/api/v1/auth/businesses');

        $list->assertOk();
        $this->assertCount(2, $list->json('businesses'));
        $this->assertTrue(collect($list->json('businesses'))->firstWhere('current', true)['merchant_id'] === $user->merchant->public_id);

        $switch = $this->actingAs($user)->postJson('/api/v1/auth/switch', [
            'merchant_id' => $other->merchant->public_id,
        ]);

        $switch->assertOk();
        $this->assertSame($other->id, $switch->json('user.id'));
        $this->assertNotEmpty($switch->json('token'));
    }

    public function test_user_cannot_switch_into_someone_elses_business(): void
    {
        $user = $this->user();
        $stranger = $this->user(['email' => 'stranger@example.co.ke']);

        $this->actingAs($user)->postJson('/api/v1/auth/switch', [
            'merchant_id' => $stranger->merchant->public_id,
        ])->assertNotFound();
    }

    public function test_guests_cannot_touch_business_endpoints(): void
    {
        $this->getJson('/api/v1/auth/businesses')->assertUnauthorized();
        $this->postJson('/api/v1/auth/businesses', [])->assertUnauthorized();
        $this->postJson('/api/v1/auth/switch', [])->assertUnauthorized();
    }
}
