<?php

namespace Database\Seeders;

use App\Models\Merchant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Creates the fixed test accounts used to sign in to the dashboard and the
 * platform admin area. Safe to run repeatedly: existing accounts are updated.
 */
class TestAccountsSeeder extends Seeder
{
    public function run(): void
    {
        $merchant = Merchant::updateOrCreate(
            ['public_id' => 'mch_icolinktest'],
            [
                'trading_name' => 'ICOLINK Test Client',
                'legal_name' => 'ICOLINK Test Client Ltd',
                'email' => 'client@icolink.co.ke',
                'phone' => '+254700000000',
                'country' => 'KE',
                'status' => 'active',
            ],
        );

        User::updateOrCreate(
            ['email' => 'admin@icolink.co.ke'],
            [
                'name' => 'ICOLINK Admin',
                'password' => Hash::make('admin@2026'),
                'email_verified_at' => now(),
                'merchant_id' => null,
                'role' => 'admin',
                'is_platform_admin' => true,
            ],
        );

        User::updateOrCreate(
            ['email' => 'client@icolink.co.ke'],
            [
                'name' => 'ICOLINK Test Client',
                'password' => Hash::make('client@2026'),
                'email_verified_at' => now(),
                'merchant_id' => $merchant->id,
                'role' => 'admin',
                'is_platform_admin' => false,
            ],
        );
    }
}
