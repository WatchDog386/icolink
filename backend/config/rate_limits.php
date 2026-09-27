<?php

/*
|--------------------------------------------------------------------------
| Rate limits
|--------------------------------------------------------------------------
|
| Requests allowed per window, per caller. The named limiters that use these
| are defined in AppServiceProvider::configureRateLimiting(); a caller over
| the limit gets a 429 with a Retry-After header.
|
| Counters live in the default cache store. Run several web servers against
| one Redis (CACHE_STORE=redis) so they share the counters; with the file or
| array store each server would count on its own.
|
*/

return [

    // Everything behind authentication, per minute. Server-to-server API keys
    // get the most room; a signed-in dashboard user a page's worth of calls
    // many times over; anything anonymous the least.
    'api' => [
        'api_key' => (int) env('RATE_LIMIT_API_KEY', 600),
        'user' => (int) env('RATE_LIMIT_USER', 240),
        'guest' => (int) env('RATE_LIMIT_GUEST', 60),
    ],

    // Password guessing: per email address and IP, and per IP across emails.
    'login' => [
        'per_email' => (int) env('RATE_LIMIT_LOGIN_PER_EMAIL', 5),
        'per_ip' => (int) env('RATE_LIMIT_LOGIN_PER_IP', 20),
    ],

    // Sign-ups per IP: a burst per minute, and a ceiling per hour.
    'register' => [
        'per_minute' => (int) env('RATE_LIMIT_REGISTER_PER_MINUTE', 5),
        'per_hour' => (int) env('RATE_LIMIT_REGISTER_PER_HOUR', 20),
    ],

    // Six-digit codes: a small space, so few guesses per minute per IP.
    'two_factor' => (int) env('RATE_LIMIT_TWO_FACTOR', 10),

    // Password and two-factor changes, per user per minute.
    'sensitive' => (int) env('RATE_LIMIT_SENSITIVE', 10),

    // New payments per merchant per minute. Each one calls a provider, so
    // this also keeps one merchant from exhausting our provider quota.
    'payments' => (int) env('RATE_LIMIT_PAYMENTS', 300),

    // Compliance document uploads per user per minute.
    'uploads' => (int) env('RATE_LIMIT_UPLOADS', 30),

    // Expensive work per merchant per minute: report exports, webhook tests
    // and replays.
    'heavy' => (int) env('RATE_LIMIT_HEAVY', 10),

    // TrioPay's hosted checkout and payment links, open to anyone: page
    // loads and status polls per IP per minute, and payment attempts (each
    // one prompts a phone) per IP per minute.
    'checkout' => [
        'reads' => (int) env('RATE_LIMIT_CHECKOUT_READS', 120),
        'attempts' => (int) env('RATE_LIMIT_CHECKOUT_ATTEMPTS', 10),
    ],

    // Provider callbacks per source IP per minute. Generous: a provider
    // posts from a handful of IPs, and dropping a callback loses a payment
    // result.
    'callbacks' => (int) env('RATE_LIMIT_CALLBACKS', 1200),

];
