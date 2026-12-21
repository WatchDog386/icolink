<?php

use Illuminate\Support\Facades\Schedule;

/*
|--------------------------------------------------------------------------
| Scheduled work
|--------------------------------------------------------------------------
|
| One cron entry runs all of this on the server:
|
|   * * * * * cd /path/to/backend && php artisan schedule:run >> /dev/null 2>&1
|
| onOneServer() keeps each task to a single run when several servers share
| the schedule (it needs a shared cache, e.g. Redis); withoutOverlapping()
| stops a slow run from being started again before it finishes.
|
*/

// Pay approved businesses yesterday's collections (T+1), each on its own
// daily, weekly or monthly schedule.
Schedule::command('icolink:settle')
    ->dailyAt('06:00')
    ->timezone('Africa/Nairobi')
    ->withoutOverlapping()
    ->onOneServer();

// Finish M-Pesa payments whose callback never came, and abandon checkouts
// nobody paid within a day.
Schedule::command('icolink:reconcile-payments')
    ->everyFiveMinutes()
    ->withoutOverlapping()
    ->onOneServer();

// Housekeeping.
Schedule::command('model:prune')->daily()->onOneServer();
Schedule::command('sanctum:prune-expired --hours=24')->daily()->onOneServer();
Schedule::command('queue:prune-failed --hours=168')->daily()->onOneServer();
