<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\StorefrontResource;
use App\Models\Storefront;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class StorefrontController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $storefronts = Storefront::where('merchant_id', $this->merchant($request)->id)
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return StorefrontResource::collection($storefronts);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        $slug = Str::slug($data['name']).'-'.Str::lower(Str::random(2));

        $storefront = Storefront::create([
            'merchant_id' => $merchant->id,
            'public_id' => 'store_'.Str::lower(Str::random(3)),
            'name' => $data['name'],
            'slug' => $slug,
            'status' => 'draft',
        ]);
        $this->audit($request, 'storefront_created', $storefront->public_id);

        return response()->json(['data' => new StorefrontResource($storefront)], 201);
    }
}
