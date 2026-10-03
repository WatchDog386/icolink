<?php

namespace App\Providers;

use App\Models\ApiKey;
use App\Models\Merchant;
use App\Models\PersonalAccessToken;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // `artisan serve` hands the PHP server only a short list of environment
        // variables. Without TEMP and TMP, PHP on Windows has nowhere to put an
        // upload, so every file (ID copies, documents) fails before Laravel runs,
        // and the startup warning it prints costs the response its CORS headers.
        ServeCommand::$passthroughVariables = array_values(array_unique([
            ...ServeCommand::$passthroughVariables, 'TEMP', 'TMP', 'TMPDIR',
        ]));
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Writes last_used_at at most once a minute instead of on every request.
        Sanctum::usePersonalAccessTokenModel(PersonalAccessToken::class);

        $this->configureRateLimiting();
    }

    /**
     * Named limiters for the throttle middleware on routes/api.php. Each is
     * counted per API key, user, merchant or IP as fits what it protects.
     */
    private function configureRateLimiting(): void
    {
        RateLimiter::for('api', function (Request $request): Limit {
            $apiKey = $request->attributes->get('apiKey');
            if ($apiKey instanceof ApiKey) {
                return $this->limit('api.api_key', 'key:'.$apiKey->id);
            }
            if ($request->user() !== null) {
                return $this->limit('api.user', 'user:'.$request->user()->getAuthIdentifier());
            }

            return $this->limit('api.guest', 'ip:'.$request->ip());
        });

        RateLimiter::for('login', fn (Request $request): array => [
            $this->limit('login.per_email', 'email:'.Str::lower((string) $request->input('email')).'|'.$request->ip()),
            $this->limit('login.per_ip', 'ip:'.$request->ip()),
        ]);

        // Distinct keys: two limits under one name and key would share a counter.
        RateLimiter::for('register', fn (Request $request): array => [
            $this->limit('register.per_minute', 'minute:'.$request->ip()),
            $this->limit('register.per_hour', 'hour:'.$request->ip(), perHour: true),
        ]);

        RateLimiter::for('two-factor', fn (Request $request): Limit => $this->limit('two_factor', 'ip:'.$request->ip()));

        RateLimiter::for('sensitive', fn (Request $request): Limit => $this->limit('sensitive', $this->callerKey($request)));

        RateLimiter::for('payments', fn (Request $request): Limit => $this->limit('payments', $this->merchantKey($request)));

        RateLimiter::for('uploads', fn (Request $request): Limit => $this->limit('uploads', $this->callerKey($request)));

        RateLimiter::for('heavy', fn (Request $request): Limit => $this->limit('heavy', $this->merchantKey($request)));

        RateLimiter::for('callbacks', fn (Request $request): Limit => $this->limit('callbacks', 'ip:'.$request->ip()));

        RateLimiter::for('checkout', fn (Request $request): Limit => $this->limit('checkout.reads', 'ip:'.$request->ip()));

        RateLimiter::for('checkout-attempts', fn (Request $request): Limit => $this->limit('checkout.attempts', 'ip:'.$request->ip()));
    }

    /**
     * A limit sized by config/rate_limits.php (read per request, so a change
     * applies without a restart), with the API's JSON error saying when to
     * try again.
     */
    private function limit(string $setting, string $key, bool $perHour = false): Limit
    {
        $max = (int) config("rate_limits.{$setting}");

        return ($perHour ? Limit::perHour($max) : Limit::perMinute($max))
            ->by($key)
            ->response(fn (Request $request, array $headers): JsonResponse => response()->json([
                'message' => 'Too many requests. Please wait '.($headers['Retry-After'] ?? 60).' seconds and try again.',
                'retry_after' => (int) ($headers['Retry-After'] ?? 60),
            ], 429, $headers));
    }

    /** The signed-in user, else the IP. */
    private function callerKey(Request $request): string
    {
        return $request->user() !== null
            ? 'user:'.$request->user()->getAuthIdentifier()
            : 'ip:'.$request->ip();
    }

    /** The merchant, whether reached by API key or dashboard session; else the IP. */
    private function merchantKey(Request $request): string
    {
        $merchant = $request->attributes->get('merchant');
        $merchantId = $merchant instanceof Merchant ? $merchant->id : $request->user()?->merchant_id;

        return $merchantId !== null ? 'merchant:'.$merchantId : 'ip:'.$request->ip();
    }
}
