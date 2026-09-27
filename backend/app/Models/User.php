<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Support\Totp;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password', 'merchant_id', 'role', 'is_developer', 'two_factor_enabled', 'is_platform_admin'])]
#[Hidden(['password', 'remember_token', 'two_factor_secret', 'two_factor_recovery_codes'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /** How many single-use recovery codes are issued per enrolment. */
    public const RECOVERY_CODE_COUNT = 8;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_developer' => 'boolean',
            'two_factor_enabled' => 'boolean',
            'is_platform_admin' => 'boolean',
            'two_factor_secret' => 'encrypted',
            'two_factor_recovery_codes' => 'encrypted:array',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * Whether this user may act across every merchant on the gateway.
     *
     * Distinct from `role`, which only describes their standing inside their
     * own merchant.
     */
    public function isPlatformAdmin(): bool
    {
        return (bool) $this->is_platform_admin;
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    /**
     * Whether 2FA is actually in force for this user.
     *
     * Deliberately requires a *confirmed* secret, not just the flag: a user
     * who started enrolment and closed the tab must still be able to sign in.
     */
    public function hasTwoFactorEnabled(): bool
    {
        return $this->two_factor_enabled
            && $this->two_factor_secret !== null
            && $this->two_factor_confirmed_at !== null;
    }

    /** Verify a 6-digit TOTP against this user's secret. */
    public function verifyTwoFactorCode(string $code): bool
    {
        if ($this->two_factor_secret === null) {
            return false;
        }

        return Totp::verify($this->two_factor_secret, $code);
    }

    /**
     * Consume a recovery code if it matches an unused one.
     *
     * Codes are stored hashed and removed on use, so each works exactly once
     * and the stored form is useless to anyone reading the database.
     */
    public function consumeRecoveryCode(string $code): bool
    {
        $code = trim($code);
        $codes = $this->two_factor_recovery_codes ?? [];

        foreach ($codes as $index => $hashed) {
            if (Hash::check($code, $hashed)) {
                unset($codes[$index]);
                $this->two_factor_recovery_codes = array_values($codes);
                $this->save();

                return true;
            }
        }

        return false;
    }

    /**
     * Issue a fresh set of recovery codes, returning the plaintext to show the
     * user once. Only the hashes are persisted.
     *
     * @return list<string>
     */
    public function generateRecoveryCodes(): array
    {
        $plain = [];
        for ($i = 0; $i < self::RECOVERY_CODE_COUNT; $i++) {
            $plain[] = Str::lower(Str::random(5).'-'.Str::random(5));
        }

        $this->two_factor_recovery_codes = array_map(
            static fn (string $code): string => Hash::make($code),
            $plain
        );

        return $plain;
    }
}
