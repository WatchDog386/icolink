<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'daraja' => [
        'env' => env('DARAJA_ENV', 'sandbox'),
        'consumer_key' => env('DARAJA_CONSUMER_KEY'),
        'consumer_secret' => env('DARAJA_CONSUMER_SECRET'),
        'shortcode' => env('DARAJA_SHORTCODE'),
        'passkey' => env('DARAJA_PASSKEY'),
        'callback_url' => env('DARAJA_CALLBACK_URL'),
        // A long random secret added to the callback URL; callbacks without
        // it are rejected. Required in production (with or without the IPs).
        'callback_token' => env('DARAJA_CALLBACK_TOKEN'),
        // Comma-separated IPs Safaricom posts callbacks from. Empty: any IP
        // (the token still applies). Behind a proxy, set TRUSTED_PROXIES so
        // the real sender's IP is seen.
        'allowed_ips' => env('DARAJA_ALLOWED_IPS'),
        // B2C (money out to M-Pesa numbers: transfers and refunds). The
        // security credential is the initiator password encrypted with
        // Safaricom's certificate, as the Daraja portal generates it.
        'b2c_shortcode' => env('DARAJA_B2C_SHORTCODE'),
        'b2c_initiator' => env('DARAJA_B2C_INITIATOR'),
        'b2c_security_credential' => env('DARAJA_B2C_SECURITY_CREDENTIAL'),
    ],

    'airtel' => [
        'client_id' => env('AIRTEL_CLIENT_ID'),
        'client_secret' => env('AIRTEL_CLIENT_SECRET'),
        'shortcode' => env('AIRTEL_SHORTCODE'),
    ],

    'card' => [
        'provider' => env('CARD_PROVIDER'),
        'secret_key' => env('CARD_SECRET_KEY'),
        'public_key' => env('CARD_PUBLIC_KEY'),
        'webhook_secret' => env('CARD_WEBHOOK_SECRET'),
    ],

    'webhooks' => [
        'secret' => env('WEBHOOK_SECRET'),
        'tolerance_seconds' => env('WEBHOOK_TOLERANCE_SECONDS', 300),
    ],

];
