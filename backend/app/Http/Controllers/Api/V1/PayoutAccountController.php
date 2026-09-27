<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\PayoutAccountResource;
use App\Models\PayoutAccount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Where a business's settlements are paid. Exactly one account is primary
 * while any exist; settlements go to it.
 */
class PayoutAccountController extends Controller
{
    use ResolvesMerchant;

    public function index(Request $request): AnonymousResourceCollection
    {
        return PayoutAccountResource::collection(
            PayoutAccount::where('merchant_id', $this->merchant($request)->id)
                ->orderByDesc('is_primary')
                ->orderBy('id')
                ->get(),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        // An M-Pesa account is a phone number ("M-Pesa", paid by B2C), a
        // Paybill or a Till; the provider says which, so it's one of those.
        $mpesa = $request->input('kind') === 'mpesa';
        $phone = $mpesa && $request->input('provider') === PayoutAccount::MPESA_PHONE;

        $data = $request->validate([
            'kind' => ['required', Rule::in(PayoutAccount::KINDS)],
            'provider' => ['required', 'string', 'max:255', ...($mpesa ? [Rule::in(PayoutAccount::MPESA_PROVIDERS)] : [])],
            'name' => ['required', 'string', 'max:255'],
            'number' => ['required', 'string', 'max:34', $phone ? 'regex:/^254(7|1)\d{8}$/' : ($mpesa ? 'regex:/^\d{5,7}$/' : 'regex:/^[0-9A-Za-z-]+$/')],
            'branch' => ['nullable', 'string', 'max:255'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'primary' => ['sometimes', 'boolean'],
        ], [
            'number.regex' => match (true) {
                $phone => 'Enter the M-Pesa number as 2547XXXXXXXX.',
                $mpesa => 'A Paybill or Till number is 5 to 7 digits.',
                default => 'Use only letters, numbers and dashes.',
            },
            'provider.in' => 'Choose M-Pesa, M-Pesa Paybill or M-Pesa Till.',
        ]);

        $account = DB::transaction(function () use ($merchant, $data): PayoutAccount {
            $first = ! PayoutAccount::where('merchant_id', $merchant->id)->exists();
            $primary = $first || ($data['primary'] ?? false);
            if ($primary) {
                PayoutAccount::where('merchant_id', $merchant->id)->update(['is_primary' => false]);
            }

            return PayoutAccount::create([
                'merchant_id' => $merchant->id,
                'public_id' => 'pa_'.Str::lower(Str::random(12)),
                'kind' => $data['kind'],
                'provider' => $data['provider'],
                'account_name' => $data['name'],
                'account_number' => $data['number'],
                'branch' => $data['branch'] ?? null,
                'currency' => strtoupper($data['currency'] ?? 'KES'),
                'is_primary' => $primary,
            ]);
        });
        $this->audit($request, 'payout_account_added', $account->public_id);

        return response()->json(['data' => new PayoutAccountResource($account)], 201);
    }

    /**
     * Make an account the primary one (the only change allowed: to change
     * the number itself, add a new account and remove the old).
     */
    public function makePrimary(Request $request, string $id): JsonResponse
    {
        $merchant = $this->merchant($request);
        $account = PayoutAccount::where('merchant_id', $merchant->id)->where('public_id', $id)->firstOrFail();

        DB::transaction(function () use ($merchant, $account): void {
            PayoutAccount::where('merchant_id', $merchant->id)->update(['is_primary' => false]);
            $account->update(['is_primary' => true]);
        });
        $this->audit($request, 'payout_account_primary', $account->public_id);

        return response()->json(['data' => new PayoutAccountResource($account->fresh())]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $merchant = $this->merchant($request);
        $account = PayoutAccount::where('merchant_id', $merchant->id)->where('public_id', $id)->firstOrFail();

        abort_if(
            $account->is_primary && PayoutAccount::where('merchant_id', $merchant->id)->count() > 1,
            422,
            'Make another account primary before removing this one.',
        );

        $account->delete();
        $this->audit($request, 'payout_account_removed', $id);

        return response()->json(['message' => 'Payout account removed.']);
    }
}
