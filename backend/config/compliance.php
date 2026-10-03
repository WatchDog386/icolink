<?php

return [

    /*
    |--------------------------------------------------------------------------
    | ID copies
    |--------------------------------------------------------------------------
    |
    | Whether each owner, partner, director or trustee must upload their ID
    | (front and back, or a passport's photo page) before the application can
    | be submitted. Off for now: uploads are offered but optional. Turn it on
    | once ID uploads are reliable in every environment.
    |
    */

    'require_id_copies' => (bool) env('COMPLIANCE_REQUIRE_ID_COPIES', false),

];
