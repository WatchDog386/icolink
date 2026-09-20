<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\FxRateResource;
use App\Models\FxRate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class FxController extends Controller
{
    /**
     * Live FX board (mid-market + 0.5%).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        return FxRateResource::collection(FxRate::orderBy('pair')->get());
    }
}
