<?php

namespace App\Support;

/**
 * Kenyan mobile numbers, in the 2547XXXXXXXX / 2541XXXXXXXX form M-Pesa and
 * Airtel Money take.
 */
final class Msisdn
{
    /** "0712 345 678", "+254712345678" or "712345678" to 254712345678; null if it isn't one. */
    public static function normalize(?string $phone): ?string
    {
        $digits = preg_replace('/[\s()+-]/', '', (string) $phone);

        return preg_match('/^(?:254|0)?([17]\d{8})$/', (string) $digits, $m) === 1 ? '254'.$m[1] : null;
    }

    /** 254712345678 to "+254 7•• ••• 678", for showing a number back to someone who may not own it. */
    public static function mask(?string $msisdn): ?string
    {
        if ($msisdn === null || strlen($msisdn) !== 12) {
            return null;
        }

        return '+254 '.$msisdn[3].'•• ••• '.substr($msisdn, -3);
    }
}
