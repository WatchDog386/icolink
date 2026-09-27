<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\TransferRecipientResource;
use App\Models\TransferRecipient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * The people and businesses a business sends transfers to. Saved here, not
 * in a browser, so the whole team shares one list.
 */
class TransferRecipientController extends Controller
{
    use ResolvesMerchant;

    public function index(Request $request): AnonymousResourceCollection
    {
        return TransferRecipientResource::collection(
            TransferRecipient::where('merchant_id', $this->merchant($request)->id)->orderBy('name')->get(),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', Rule::in(TransferRecipient::TYPES)],
            // Kenyan mobile numbers, as M-Pesa and Airtel take them: 2547XXXXXXXX or 2541XXXXXXXX.
            'account' => ['required', 'string', 'max:34', ...($request->input('type') === 'bank' ? [] : ['regex:/^254(7|1)\d{8}$/'])],
            'bank' => ['required_if:type,bank', 'nullable', 'string', 'max:255'],
        ], [
            'account.regex' => 'Enter the phone number as 2547XXXXXXXX.',
        ]);

        $recipient = TransferRecipient::create([
            'merchant_id' => $merchant->id,
            'public_id' => 'rcp_'.Str::lower(Str::random(12)),
            'name' => $data['name'],
            'type' => $data['type'],
            'account' => preg_replace('/\s+/', '', $data['account']),
            'bank' => $data['type'] === 'bank' ? $data['bank'] : null,
        ]);
        $this->audit($request, 'transfer_recipient_added', $recipient->public_id);

        return response()->json(['data' => new TransferRecipientResource($recipient)], 201);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $recipient = TransferRecipient::where('merchant_id', $this->merchant($request)->id)
            ->where('public_id', $id)
            ->firstOrFail();

        // Transfers already made keep their record (the recipient reference
        // is cleared, the description stays).
        $recipient->delete();
        $this->audit($request, 'transfer_recipient_removed', $id);

        return response()->json(['message' => 'Recipient removed.']);
    }
}
