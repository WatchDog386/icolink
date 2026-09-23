<?php

namespace App\Support;

use Random\RandomException;

/**
 * RFC 6238 time-based one-time passwords, and the RFC 4648 Base32 codec they
 * need. Implemented here rather than pulled in as a package so the 2FA path
 * has no third-party dependency: it is ~80 lines of HMAC and bit-shuffling,
 * and every authenticator app (Google Authenticator, Authy, 1Password) speaks
 * exactly this.
 */
final class Totp
{
    /** RFC 4648 Base32 alphabet. Authenticator apps expect secrets in this. */
    private const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

    /** Seconds per code. 30 is what every authenticator app assumes. */
    public const PERIOD = 30;

    /** Code length. 6 is what every authenticator app assumes. */
    public const DIGITS = 6;

    /**
     * How many periods either side of "now" still verify.
     *
     * 1 means a code stays good for ~90s total, which absorbs clock drift
     * between the server and the user's phone without meaningfully widening
     * the guess space.
     */
    public const WINDOW = 1;

    /**
     * A fresh Base32 secret. 20 bytes = 160 bits, the RFC 4226 recommendation.
     *
     * @throws RandomException
     */
    public static function generateSecret(int $bytes = 20): string
    {
        return self::base32Encode(random_bytes($bytes));
    }

    /**
     * The otpauth:// URI an authenticator app scans from a QR code.
     *
     * `issuer` shows as the account label in the app, so it should be the
     * product name, not the merchant's.
     */
    public static function provisioningUri(string $secret, string $account, string $issuer): string
    {
        return 'otpauth://totp/'.rawurlencode($issuer).':'.rawurlencode($account).'?'.http_build_query([
            'secret' => $secret,
            'issuer' => $issuer,
            'algorithm' => 'SHA1',
            'digits' => self::DIGITS,
            'period' => self::PERIOD,
        ], '', '&', PHP_QUERY_RFC3986);
    }

    /**
     * The code for one counter step. Exposed so tests can produce a valid code
     * without sleeping through a real 30-second window.
     */
    public static function codeAt(string $secret, int $counter): string
    {
        $key = self::base32Decode($secret);

        // Counter as a 64-bit big-endian integer (RFC 4226 §5.1).
        $binCounter = pack('J', $counter);
        $hash = hash_hmac('sha1', $binCounter, $key, true);

        // Dynamic truncation (RFC 4226 §5.3).
        $offset = ord($hash[19]) & 0x0F;
        $binary = ((ord($hash[$offset]) & 0x7F) << 24)
            | ((ord($hash[$offset + 1]) & 0xFF) << 16)
            | ((ord($hash[$offset + 2]) & 0xFF) << 8)
            | (ord($hash[$offset + 3]) & 0xFF);

        return str_pad(
            (string) ($binary % (10 ** self::DIGITS)),
            self::DIGITS,
            '0',
            STR_PAD_LEFT
        );
    }

    /** The code for right now. */
    public static function code(string $secret, ?int $timestamp = null): string
    {
        return self::codeAt($secret, intdiv($timestamp ?? time(), self::PERIOD));
    }

    /**
     * Verify a user-supplied code against the secret, allowing WINDOW periods
     * of drift either way. Compared with hash_equals so the check is not
     * timing-distinguishable.
     */
    public static function verify(string $secret, string $code, ?int $timestamp = null): bool
    {
        $code = preg_replace('/\D/', '', $code) ?? '';
        if (strlen($code) !== self::DIGITS) {
            return false;
        }

        $counter = intdiv($timestamp ?? time(), self::PERIOD);

        for ($i = -self::WINDOW; $i <= self::WINDOW; $i++) {
            if (hash_equals(self::codeAt($secret, $counter + $i), $code)) {
                return true;
            }
        }

        return false;
    }

    public static function base32Encode(string $bytes): string
    {
        if ($bytes === '') {
            return '';
        }

        $bits = '';
        foreach (str_split($bytes) as $byte) {
            $bits .= str_pad(decbin(ord($byte)), 8, '0', STR_PAD_LEFT);
        }

        $out = '';
        foreach (str_split($bits, 5) as $chunk) {
            $out .= self::ALPHABET[bindec(str_pad($chunk, 5, '0', STR_PAD_RIGHT))];
        }

        return $out;
    }

    public static function base32Decode(string $secret): string
    {
        // Authenticator apps show secrets in spaced, lower-cased groups; accept
        // whatever the user pastes back.
        $secret = strtoupper(preg_replace('/[^A-Za-z2-7]/', '', $secret) ?? '');
        if ($secret === '') {
            return '';
        }

        $bits = '';
        foreach (str_split($secret) as $char) {
            $index = strpos(self::ALPHABET, $char);
            if ($index === false) {
                continue;
            }
            $bits .= str_pad(decbin($index), 5, '0', STR_PAD_LEFT);
        }

        $out = '';
        foreach (str_split($bits, 8) as $chunk) {
            if (strlen($chunk) === 8) {
                $out .= chr(bindec($chunk));
            }
        }

        return $out;
    }
}
