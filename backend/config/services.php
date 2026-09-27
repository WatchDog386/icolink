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

    // Airtel Money Open API (collections). UAT credentials when AIRTEL_ENV
    // is sandbox, production credentials when it is production.
    'airtel' => [
        'env' => env('AIRTEL_ENV', 'sandbox'),
        'client_id' => env('AIRTEL_CLIENT_ID'),
        'client_secret' => env('AIRTEL_CLIENT_SECRET'),
        // The callback URL is set on the app in Airtel's developer portal:
        // add ?token=<this> to it. Callbacks without it are rejected.
        'callback_token' => env('AIRTEL_CALLBACK_TOKEN'),
    ],

    // Cards through Pesapal (API 3.0). Sandbox keys when PESAPAL_ENV is
    // sandbox, production keys when it is production.
    'pesapal' => [
        'env' => env('PESAPAL_ENV', 'sandbox'),
        'consumer_key' => env('PESAPAL_CONSUMER_KEY'),
        'consumer_secret' => env('PESAPAL_CONSUMER_SECRET'),
        // Where Pesapal sends payment notifications (IPN). Defaults to
        // APP_URL/api/v1/callbacks/card, and is registered with Pesapal on
        // first use unless PESAPAL_IPN_ID is set.
        'ipn_url' => env('PESAPAL_IPN_URL'),
        'ipn_id' => env('PESAPAL_IPN_ID'),
        // Added to the IPN URL; notifications without it are rejected.
        'ipn_token' => env('PESAPAL_IPN_TOKEN'),
    ],

    'webhooks' => [
        'secret' => env('WEBHOOK_SECRET'),
        'tolerance_seconds' => env('WEBHOOK_TOLERANCE_SECONDS', 300),
    ],

];
