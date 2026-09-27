<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

abstract class Controller
{
    /** The largest page any list endpoint serves. */
    protected const MAX_PER_PAGE = 100;

    /**
     * The page size a list request asked for, kept between 1 and 100 so one
     * request can't pull a whole table.
     */
    protected function perPage(Request $request, int $default = 15): int
    {
        return max(1, min($request->integer('per_page', $default), self::MAX_PER_PAGE));
    }
}
