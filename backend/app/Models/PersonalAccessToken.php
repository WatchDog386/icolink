<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Laravel\Sanctum\PersonalAccessToken as SanctumPersonalAccessToken;

/**
 * Sanctum's token, with one change: Sanctum stamps last_used_at on every
 * authenticated request, which turns every dashboard read into a database
 * write. Here the stamp is written at most once a minute; "last used" stays
 * accurate to the minute.
 */
class PersonalAccessToken extends SanctumPersonalAccessToken
{
    /** Seconds between last_used_at writes. */
    public const TOUCH_INTERVAL = 60;

    /**
     * @param  array<string, mixed>  $options
     */
    public function save(array $options = []): bool
    {
        if ($this->exists && array_keys($this->getDirty()) === ['last_used_at']) {
            $previous = $this->getOriginal('last_used_at');

            if ($previous instanceof CarbonInterface && $previous->diffInSeconds(now(), true) < self::TOUCH_INTERVAL) {
                return true;
            }
        }

        return parent::save($options);
    }
}
