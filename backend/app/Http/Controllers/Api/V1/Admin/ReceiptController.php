<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\Admin\Concerns\AuditsPlatformChanges;
use App\Http\Controllers\Api\V1\Admin\Concerns\BillingCalculations;
use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Receipt;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ReceiptController extends Controller
{
    use AuditsPlatformChanges;
    use BillingCalculations;

    private const STATUSES = ['draft', 'issued', 'paid', 'cancelled', 'refunded'];

    private const METHODS = ['cash', 'card', 'bank_transfer', 'mobile_money', 'cheque', 'other'];

    public function index(Request $request): JsonResponse
    {
        $query = Receipt::query()->with('invoice:id,public_id');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->whereLike('receipt_number', "%{$search}%")
                    ->orWhereLike('invoice_number', "%{$search}%")
                    ->orWhereLike('customer_name', "%{$search}%")
                    ->orWhereLike('customer_email', "%{$search}%")
                    ->orWhereLike('payment_reference', "%{$search}%");
            });
        }

        $receipts = $query->latest()->paginate($this->perPage($request, 20));

        return response()->json([
            'data' => $receipts->getCollection()->map(fn (Receipt $receipt): array => $this->receiptArray($receipt)),
            'meta' => [
                'total' => $receipts->total(),
                'per_page' => $receipts->perPage(),
                'current_page' => $receipts->currentPage(),
                'last_page' => $receipts->lastPage(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules(true));
        $data = $this->applyDefaults($data);

        if (! empty($data['invoice_id'])) {
            $invoice = Invoice::where('public_id', $data['invoice_id'])->firstOrFail();
            $data['invoice_id'] = $invoice->id;
            $data['invoice_number'] = $data['invoice_number'] ?? $invoice->invoice_number;
        } else {
            $data['invoice_id'] = null;
        }

        $computed = $this->computeBilling($data);
        $status = $data['status'];
        $amountPaid = in_array($status, ['paid'], true)
            ? $computed['total']
            : (int) ($data['amount_paid'] ?? 0);
        $amountPaid = min(max(0, $amountPaid), $computed['total']);

        $receipt = Receipt::create(array_merge($data, [
            'public_id' => 'rcp_'.Str::lower(Str::random(10)),
            'receipt_number' => $this->nextDocumentNumber(Receipt::class, 'receipt_number', 'RCP'),
            'items' => $computed['items'],
            'subtotal' => $computed['subtotal'],
            'tax_rate' => $computed['tax_rate'],
            'tax_amount' => $computed['tax_amount'],
            'discount' => $computed['discount'],
            'discount_type' => $computed['discount_type'],
            'total' => $computed['total'],
            'amount_paid' => $amountPaid,
            'balance' => $computed['total'] - $amountPaid,
            'created_by' => $request->user()?->id,
            'updated_by' => $request->user()?->id,
        ]));

        $this->auditPlatform($request, 'platform.receipt.created', $receipt->public_id);

        $receipt->load('invoice:id,public_id');

        return response()->json(['data' => $this->receiptArray($receipt)], 201);
    }

    public function show(string $publicId): JsonResponse
    {
        $receipt = Receipt::with('invoice:id,public_id')->where('public_id', $publicId)->firstOrFail();

        return response()->json(['data' => $this->receiptArray($receipt)]);
    }

    public function update(Request $request, string $publicId): JsonResponse
    {
        $receipt = Receipt::with('invoice:id,public_id')->where('public_id', $publicId)->firstOrFail();
        $data = $request->validate($this->rules(false));

        if (array_key_exists('invoice_id', $data)) {
            if (! empty($data['invoice_id'])) {
                $invoice = Invoice::where('public_id', $data['invoice_id'])->firstOrFail();
                $data['invoice_id'] = $invoice->id;
                $data['invoice_number'] = $data['invoice_number'] ?? $receipt->invoice_number ?? $invoice->invoice_number;
            } else {
                $data['invoice_id'] = null;
            }
        }

        $merged = array_merge($receipt->toArray(), $data);
        $computed = $this->computeBilling($merged);
        $status = $data['status'] ?? $receipt->status;

        $amountPaid = array_key_exists('amount_paid', $data)
            ? (int) $data['amount_paid']
            : (int) $receipt->amount_paid;
        if ($status === 'paid') {
            $amountPaid = $computed['total'];
        }
        $amountPaid = min(max(0, $amountPaid), $computed['total']);

        $fillable = [
            'invoice_id', 'invoice_number', 'customer_name', 'customer_email', 'customer_phone',
            'customer_location', 'payment_method', 'payment_date', 'receipt_date', 'status',
            'service_description', 'plan_name', 'plan_price', 'plan_speed', 'notes', 'terms',
            'payment_reference', 'transaction_id', 'bank_reference', 'sent_to_customer',
            'sent_via_email', 'sent_at', 'send_count', 'refund_amount', 'refund_reason', 'refunded_at',
        ];

        $update = [];
        foreach ($fillable as $field) {
            if (array_key_exists($field, $data)) {
                $update[$field] = $data[$field];
            }
        }

        if ($status === 'refunded' && empty($update['refunded_at']) && ! $receipt->refunded_at) {
            $update['refunded_at'] = now();
        }

        $update = array_merge($update, [
            'items' => $computed['items'],
            'subtotal' => $computed['subtotal'],
            'tax_rate' => $computed['tax_rate'],
            'tax_amount' => $computed['tax_amount'],
            'discount' => $computed['discount'],
            'discount_type' => $computed['discount_type'],
            'total' => $computed['total'],
            'amount_paid' => $amountPaid,
            'balance' => $computed['total'] - $amountPaid,
            'updated_by' => $request->user()?->id,
        ]);

        $receipt->update($update);
        $this->auditPlatform($request, 'platform.receipt.updated', $receipt->public_id);

        return response()->json(['data' => $this->receiptArray($receipt->refresh()->load('invoice:id,public_id'))]);
    }

    public function markPaid(Request $request, string $publicId): JsonResponse
    {
        $receipt = Receipt::with('invoice:id,public_id')->where('public_id', $publicId)->firstOrFail();
        $request->validate([
            'payment_method' => ['sometimes', 'string', 'in:'.implode(',', self::METHODS)],
            'payment_reference' => ['sometimes', 'nullable', 'string', 'max:120'],
        ]);

        $update = [
            'status' => 'paid',
            'amount_paid' => $receipt->total,
            'balance' => 0,
            'updated_by' => $request->user()?->id,
        ];
        if ($request->filled('payment_method')) {
            $update['payment_method'] = $request->input('payment_method');
        }
        if ($request->filled('payment_reference')) {
            $update['payment_reference'] = $request->input('payment_reference');
        }

        $receipt->update($update);
        $this->auditPlatform($request, 'platform.receipt.paid', $receipt->public_id);

        return response()->json(['data' => $this->receiptArray($receipt->refresh()->load('invoice:id,public_id'))]);
    }

    public function refund(Request $request, string $publicId): JsonResponse
    {
        $receipt = Receipt::with('invoice:id,public_id')->where('public_id', $publicId)->firstOrFail();
        $data = $request->validate([
            'refund_amount' => ['required', 'integer', 'min:0'],
            'refund_reason' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ]);

        $receipt->update([
            'status' => 'refunded',
            'refund_amount' => min((int) $data['refund_amount'], $receipt->amount_paid),
            'refund_reason' => $data['refund_reason'] ?? null,
            'refunded_at' => now(),
            'updated_by' => $request->user()?->id,
        ]);

        $this->auditPlatform($request, 'platform.receipt.refunded', $receipt->public_id);

        return response()->json(['data' => $this->receiptArray($receipt->refresh()->load('invoice:id,public_id'))]);
    }

    public function fromInvoice(Request $request, string $invoicePublicId): JsonResponse
    {
        $invoice = Invoice::where('public_id', $invoicePublicId)->firstOrFail();
        $isPaid = in_array($invoice->status, ['paid', 'completed'], true);
        $amountPaid = $isPaid ? $invoice->total_amount : min((int) $invoice->amount_paid, (int) $invoice->total_amount);

        $receipt = Receipt::create([
            'public_id' => 'rcp_'.Str::lower(Str::random(10)),
            'receipt_number' => $this->nextDocumentNumber(Receipt::class, 'receipt_number', 'RCP'),
            'invoice_id' => $invoice->id,
            'invoice_number' => $invoice->invoice_number,
            'customer_name' => $invoice->customer_name,
            'customer_email' => $invoice->customer_email,
            'customer_phone' => $invoice->customer_phone,
            'customer_location' => $invoice->customer_location,
            'items' => $invoice->items ?? [],
            'subtotal' => $invoice->subtotal,
            'tax_rate' => $invoice->tax_rate,
            'tax_amount' => $invoice->tax_amount,
            'discount' => $invoice->discount,
            'discount_type' => $invoice->discount_type,
            'total' => $invoice->total_amount,
            'amount_paid' => $amountPaid,
            'balance' => max(0, $invoice->total_amount - $amountPaid),
            'payment_method' => $invoice->payment_method,
            'payment_date' => now()->toDateString(),
            'receipt_date' => now()->toDateString(),
            'status' => $isPaid ? 'paid' : 'issued',
            'service_description' => trim(($invoice->plan_name ?? 'Internet service').' - '.($invoice->billing_cycle ?? 'monthly')),
            'plan_name' => $invoice->plan_name,
            'plan_price' => $invoice->plan_price,
            'plan_speed' => $invoice->plan_speed,
            'notes' => $invoice->notes,
            'terms' => $invoice->terms,
            'created_by' => $request->user()?->id,
            'updated_by' => $request->user()?->id,
        ]);

        $this->auditPlatform($request, 'platform.receipt.generated', $receipt->public_id);
        $receipt->load('invoice:id,public_id');

        return response()->json(['data' => $this->receiptArray($receipt)], 201);
    }

    public function destroy(Request $request, string $publicId): Response
    {
        $receipt = Receipt::where('public_id', $publicId)->firstOrFail();
        $receipt->delete();
        $this->auditPlatform($request, 'platform.receipt.deleted', $publicId);

        return response()->noContent();
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function applyDefaults(array $data): array
    {
        $today = now()->toDateString();

        return array_merge([
            'customer_name' => '',
            'customer_email' => '',
            'plan_name' => 'Custom',
            'plan_price' => 0,
            'payment_method' => 'mobile_money',
            'payment_date' => $today,
            'receipt_date' => $today,
            'status' => 'issued',
            'tax_rate' => 0,
            'discount' => 0,
            'discount_type' => 'none',
            'refund_amount' => 0,
        ], $data);
    }

    /**
     * @return array<string, list<string>>
     */
    private function rules(bool $creating): array
    {
        $req = $creating ? 'required' : 'sometimes';

        return [
            'invoice_id' => ['sometimes', 'nullable', 'exists:invoices,public_id'],
            'invoice_number' => ['sometimes', 'nullable', 'string', 'max:40'],
            'customer_name' => [$req, 'string', 'max:160'],
            'customer_email' => [$req, 'email', 'max:190'],
            'customer_phone' => ['sometimes', 'nullable', 'string', 'max:40'],
            'customer_location' => ['sometimes', 'nullable', 'string', 'max:190'],
            'items' => ['sometimes', 'nullable', 'array'],
            'items.*.description' => ['required_with:items', 'string', 'max:200'],
            'items.*.quantity' => ['sometimes', 'integer', 'min:1'],
            'items.*.unit_price' => ['required_with:items', 'integer', 'min:0'],
            'payment_method' => ['sometimes', 'string', 'in:'.implode(',', self::METHODS)],
            'payment_date' => ['sometimes', 'date'],
            'receipt_date' => ['sometimes', 'date'],
            'status' => ['sometimes', 'string', 'in:'.implode(',', self::STATUSES)],
            'service_description' => ['sometimes', 'nullable', 'string', 'max:500'],
            'plan_name' => ['sometimes', 'nullable', 'string', 'max:120'],
            'plan_price' => ['sometimes', 'integer', 'min:0'],
            'plan_speed' => ['sometimes', 'nullable', 'string', 'max:60'],
            'tax_rate' => ['sometimes', 'numeric', 'min:0', 'max:100'],
            'discount' => ['sometimes', 'integer', 'min:0'],
            'discount_type' => ['sometimes', 'string', 'in:none,percentage,fixed'],
            'amount_paid' => ['sometimes', 'integer', 'min:0'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'terms' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'payment_reference' => ['sometimes', 'nullable', 'string', 'max:120'],
            'transaction_id' => ['sometimes', 'nullable', 'string', 'max:120'],
            'bank_reference' => ['sometimes', 'nullable', 'string', 'max:120'],
            'sent_to_customer' => ['sometimes', 'boolean'],
            'sent_via_email' => ['sometimes', 'boolean'],
            'sent_at' => ['sometimes', 'nullable', 'date'],
            'send_count' => ['sometimes', 'integer', 'min:0'],
            'refund_amount' => ['sometimes', 'integer', 'min:0'],
            'refund_reason' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'refunded_at' => ['sometimes', 'nullable', 'date'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function receiptArray(Receipt $receipt): array
    {
        return [
            'id' => $receipt->public_id,
            'receipt_number' => $receipt->receipt_number,
            'invoice_id' => $receipt->invoice?->public_id,
            'invoice_number' => $receipt->invoice_number,
            'customer_name' => $receipt->customer_name,
            'customer_email' => $receipt->customer_email,
            'customer_phone' => $receipt->customer_phone,
            'customer_location' => $receipt->customer_location,
            'items' => $receipt->items ?? [],
            'subtotal' => $receipt->subtotal,
            'tax_rate' => $receipt->tax_rate,
            'tax_amount' => $receipt->tax_amount,
            'discount' => $receipt->discount,
            'discount_type' => $receipt->discount_type,
            'total' => $receipt->total,
            'amount_paid' => $receipt->amount_paid,
            'balance' => $receipt->balance,
            'payment_method' => $receipt->payment_method,
            'payment_date' => $receipt->payment_date?->toDateString(),
            'receipt_date' => $receipt->receipt_date?->toDateString(),
            'status' => $receipt->status,
            'service_description' => $receipt->service_description,
            'plan_name' => $receipt->plan_name,
            'plan_price' => $receipt->plan_price,
            'plan_speed' => $receipt->plan_speed,
            'notes' => $receipt->notes,
            'terms' => $receipt->terms,
            'payment_reference' => $receipt->payment_reference,
            'transaction_id' => $receipt->transaction_id,
            'bank_reference' => $receipt->bank_reference,
            'sent_to_customer' => $receipt->sent_to_customer,
            'sent_via_email' => $receipt->sent_via_email,
            'sent_at' => $receipt->sent_at?->toIso8601String(),
            'send_count' => $receipt->send_count,
            'refund_amount' => $receipt->refund_amount,
            'refund_reason' => $receipt->refund_reason,
            'refunded_at' => $receipt->refunded_at?->toIso8601String(),
            'created_at' => $receipt->created_at?->toIso8601String(),
            'updated_at' => $receipt->updated_at?->toIso8601String(),
        ];
    }
}
