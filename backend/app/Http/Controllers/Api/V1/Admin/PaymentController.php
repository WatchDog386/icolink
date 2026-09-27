<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Every payment on the gateway, not scoped to one merchant. */
class PaymentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        // Live payments unless ?mode=test asks for test ones.
        $query = Payment::query()
            ->with('merchant:id,public_id,trading_name')
            ->where('livemode', $request->query('mode') !== 'test');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->where('reference', 'like', "%{$search}%")
                    ->orWhere('provider_reference', 'like', "%{$search}%");
            });
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($provider = $request->query('provider')) {
            $query->where('provider', $provider);
        }

        $payments = $query->latest()->paginate($this->perPage($request, 25));

        return response()->json([
            'data' => $payments->getCollection()->map(fn (Payment $p): array => [
                'id' => $p->id,
                'reference' => $p->reference,
                'amount' => (int) $p->amount,
                'fee_amount' => (int) $p->fee_amount,
                'currency' => $p->currency,
                'provider' => $p->provider,
                'status' => $p->status,
                'merchant' => $p->merchant ? [
                    'id' => $p->merchant->public_id,
                    'trading_name' => $p->merchant->trading_name,
                ] : null,
                'created_at' => $p->created_at,
            ]),
            'meta' => [
                'total' => $payments->total(),
                'per_page' => $payments->perPage(),
                'current_page' => $payments->currentPage(),
                'last_page' => $payments->lastPage(),
            ],
        ]);
    }
}
