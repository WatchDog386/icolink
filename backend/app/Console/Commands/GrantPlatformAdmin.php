<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Grants, creates or revokes operator access.
 *
 * There is deliberately no way to do this from the API or the UI: operators
 * are made from the server, so a compromised merchant account can never
 * promote itself. Passwords are taken as an option or prompted for, never
 * committed to a seeder.
 *
 *   php artisan platform:admin ada@example.com
 *   php artisan platform:admin ada@example.com --create --name="Ada Lovelace"
 *   php artisan platform:admin ada@example.com --revoke
 */
class GrantPlatformAdmin extends Command
{
    protected $signature = 'platform:admin
        {email}
        {--create : Create the user if no account exists yet}
        {--name= : Display name, used with --create}
        {--password= : Password to set (prompted for when omitted)}
        {--revoke : Remove platform admin access instead}';

    protected $description = 'Grant, create or revoke a platform admin account';

    public function handle(): int
    {
        $email = $this->argument('email');
        $user = User::where('email', $email)->first();

        if ($this->option('revoke')) {
            if ($user === null) {
                $this->error("No user with email {$email}.");

                return self::FAILURE;
            }
            $user->update(['is_platform_admin' => false]);
            $this->info("{$email} is no longer a platform admin.");

            return self::SUCCESS;
        }

        if ($user === null && ! $this->option('create')) {
            $this->error("No user with email {$email}. Pass --create to make one.");

            return self::FAILURE;
        }

        $password = $this->option('password');

        if ($user === null) {
            if ($password === null) {
                $password = $this->secret('Password for the new operator');
            }

            if (Str::length((string) $password) < 12) {
                $this->error('Password must be at least 12 characters.');

                return self::FAILURE;
            }

            // Operators are not merchants: merchant_id stays null, so nothing
            // scopes them to one business.
            $user = User::create([
                'name' => $this->option('name') ?: Str::headline(Str::before($email, '@')),
                'email' => $email,
                'password' => Hash::make($password),
                'merchant_id' => null,
                'role' => 'admin',
                'is_platform_admin' => true,
            ]);

            $this->info("Created {$user->email} as a platform admin.");

            return self::SUCCESS;
        }

        $changes = ['is_platform_admin' => true];

        if ($password !== null) {
            if (Str::length($password) < 12) {
                $this->error('Password must be at least 12 characters.');

                return self::FAILURE;
            }
            $changes['password'] = Hash::make($password);
            $this->line('Password updated.');
        }

        $user->update($changes);
        $this->info("{$user->email} is now a platform admin.");

        return self::SUCCESS;
    }
}
