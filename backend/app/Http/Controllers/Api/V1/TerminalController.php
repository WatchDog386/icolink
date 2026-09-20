<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\TerminalResource;
use App\Models\Terminal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class TerminalController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $terminals = Terminal::where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return TerminalResource::collection($terminals);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'label' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
        ]);

        $terminal = Terminal::create([
            'merchant_id' => $merchant->id,
            'public_id' => 'trm_'.Str::lower(Str::random(3)),
            'label' => $data['label'],
            'location' => $data['location'],
            'status' => 'online',
            'last_seen_at' => now(),
        ]);
        $this->audit($request, 'terminal_registered', $terminal->public_id);

        return response()->json(['data' => new TerminalResource($terminal)], 201);
    }
}
