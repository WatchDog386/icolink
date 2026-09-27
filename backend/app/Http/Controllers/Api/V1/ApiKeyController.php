<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ApiKeyResource;
use App\Models\ApiKey;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ApiKeyController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $keys = ApiKey::where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($this->perPage($request));

        return ApiKeyResource::collection($keys);
    }

    /**
     * Store a newly created resource in storage. The secret is shown once.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'label' => ['required', 'string', 'max:255'],
            'env' => ['required', 'string', 'in:test,live'],
        ]);

        $secret = 'sk_'.$data['env'].'_'.Str::random(24);

        $key = ApiKey::create([
            'merchant_id' => $merchant->id,
            'created_by' => $request->user()?->id,
            'label' => $data['label'],
            'prefix' => substr($secret, 0, 12).'…',
            'key_hash' => Hash::make($secret),
            'lookup_hash' => ApiKey::lookupHash($secret),
            'env' => $data['env'],
            'status' => 'active',
        ]);
        $this->audit($request, 'api_key_created', $key->prefix);

        return response()->json([
            'data' => new ApiKeyResource($key),
            'secret' => $secret,
            'warning' => 'Copy the secret now — it will never be shown again.',
        ], 201);
    }

    /**
     * Rotate a key: revoke the old row and issue a fresh secret.
     */
    public function rotate(Request $request, string $id): JsonResponse
    {
        $merchant = $this->merchant($request);

        $old = ApiKey::where('merchant_id', $merchant->id)->findOrFail($id);
        $old->update(['status' => 'revoked']);

        $secret = 'sk_'.$old->env.'_'.Str::random(24);

        $key = ApiKey::create([
            'merchant_id' => $merchant->id,
            'created_by' => $request->user()?->id,
            'label' => $old->label,
            'prefix' => substr($secret, 0, 12).'…',
            'key_hash' => Hash::make($secret),
            'lookup_hash' => ApiKey::lookupHash($secret),
            'env' => $old->env,
            'status' => 'active',
        ]);
        $this->audit($request, 'api_key_rotated', $key->prefix);

        return response()->json([
            'data' => new ApiKeyResource($key),
            'secret' => $secret,
            'warning' => 'Copy the secret now — it will never be shown again.',
        ], 201);
    }

    /**
     * Revoke a key.
     */
    public function destroy(Request $request, string $id): JsonResponse
    {
        $merchant = $this->merchant($request);

        $key = ApiKey::where('merchant_id', $merchant->id)->findOrFail($id);
        $key->update(['status' => 'revoked']);
        $this->audit($request, 'api_key_revoked', $key->prefix);

        return response()->json(['message' => 'Key revoked.']);
    }
}
