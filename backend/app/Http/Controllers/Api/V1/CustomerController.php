<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\CustomerResource;
use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CustomerController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $customers = Customer::where('merchant_id', $this->merchant($request)->id)
            ->when($request->string('search')->toString(), fn ($q, $search) => $q->where('email', 'like', "%{$search}%"))
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return CustomerResource::collection($customers);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $customer = Customer::create([...$data, 'merchant_id' => $merchant->id]);
        $this->audit($request, 'customer_created', $customer->email);

        return response()->json(['data' => new CustomerResource($customer)], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id): CustomerResource
    {
        $customer = Customer::where('merchant_id', $this->merchant($request)->id)
            ->findOrFail($id);

        return new CustomerResource($customer);
    }
}
