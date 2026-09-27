<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ProfileUpdateTest extends TestCase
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

    public function test_user_can_update_own_name_and_email(): void
    {
        $user = $this->user();

        $response = $this->actingAs($user)->patchJson('/api/v1/auth/profile', [
            'name' => 'Brian Otieno',
            'email' => 'brian@example.co.ke',
        ]);

        $response->assertOk()->assertJsonPath('user.email', 'brian@example.co.ke');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Brian Otieno',
            'email' => 'brian@example.co.ke',
        ]);
    }

    public function test_user_cannot_take_an_email_used_in_the_same_business(): void
    {
        $merchant = Merchant::factory()->create();
        $user = User::factory()->create([
            'email' => 'owner@example.co.ke',
            'merchant_id' => $merchant->id,
            'role' => 'admin',
        ]);
        $other = User::factory()->create([
            'email' => 'taken@example.co.ke',
            'merchant_id' => $merchant->id,
            'role' => 'member',
        ]);

        $this->actingAs($user)->patchJson('/api/v1/auth/profile', [
            'name' => 'Grace Wanjiru',
            'email' => $other->email,
        ])->assertUnprocessable();

        $this->assertSame('owner@example.co.ke', $user->fresh()?->email);
    }

    public function test_user_may_reuse_an_email_from_another_business(): void
    {
        $user = $this->user();
        $other = $this->user(['email' => 'sibling@example.co.ke']);

        $this->actingAs($user)->patchJson('/api/v1/auth/profile', [
            'name' => 'Grace Wanjiru',
            'email' => $other->email,
        ])->assertOk();

        $this->assertSame('sibling@example.co.ke', $user->fresh()?->email);
    }

    public function test_user_cannot_escalate_role_or_merchant_through_profile(): void
    {
        $user = $this->user();

        $this->actingAs($user)->patchJson('/api/v1/auth/profile', [
            'name' => 'Grace Wanjiru',
            'email' => 'owner@example.co.ke',
            'role' => 'owner',
            'is_platform_admin' => true,
        ])->assertOk();

        $fresh = $user->fresh();
        $this->assertSame('admin', $fresh?->role);
        $this->assertFalse((bool) $fresh?->is_platform_admin);
    }

    public function test_user_can_change_password_with_current_password(): void
    {
        $user = $this->user();

        $this->actingAs($user)->postJson('/api/v1/auth/password', [
            'current_password' => 'correct-horse-battery-staple',
            'password' => 'brand-new-passphrase-12',
            'password_confirmation' => 'brand-new-passphrase-12',
        ])->assertOk();

        $this->assertTrue(Hash::check('brand-new-passphrase-12', $user->fresh()?->password));
    }

    public function test_password_change_rejects_wrong_current_password(): void
    {
        $user = $this->user();

        $this->actingAs($user)->postJson('/api/v1/auth/password', [
            'current_password' => 'not-the-password',
            'password' => 'brand-new-passphrase-12',
            'password_confirmation' => 'brand-new-passphrase-12',
        ])->assertUnprocessable();

        $this->assertTrue(Hash::check('correct-horse-battery-staple', $user->fresh()?->password));
    }

    public function test_guests_cannot_touch_profile_endpoints(): void
    {
        $this->patchJson('/api/v1/auth/profile', [
            'name' => 'Nobody',
            'email' => 'nobody@example.co.ke',
        ])->assertUnauthorized();

        $this->postJson('/api/v1/auth/password', [
            'current_password' => 'x',
            'password' => 'brand-new-passphrase-12',
            'password_confirmation' => 'brand-new-passphrase-12',
        ])->assertUnauthorized();
    }
}
