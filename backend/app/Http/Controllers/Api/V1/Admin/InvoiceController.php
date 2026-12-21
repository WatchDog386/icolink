<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\Admin\Concerns\AuditsPlatformChanges;
use App\Http\Controllers\Api\V1\Admin\Concerns\BillingCalculations;
use App\Http\Controllers\Controller;
use App\Models\Invoice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class InvoiceController extends Controller
{
    use AuditsPlatformChanges;
    use BillingCalculations;

    private const STATUSES = ['draft', 'pending', 'sent', 'paid', 'partially_paid', 'overdue', 'cancelled', 'completed'];

    private const METHODS = ['cash', 'card', 'bank_transfer', 'mobile_money', 'cheque', 'other'];

    public function index(Request $request): JsonResponse
    {
        $query = Invoice::query();

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->whereLike('invoice_number', "%{$search}%")
                    ->orWhereLike('customer_name', "%{$search}%")
                    ->orWhereLike('customer_email', "%{$search}%")
                    ->orWhereLike('plan_name', "%{$search}%")
                    ->orWhereLike('client_account_number', "%{$search}%");
            });
        }

        $invoices = $query->latest()->paginate($this->perPage($request, 20));

        return response()->json([
            'data' => $invoices->getCollection()->map(fn (Invoice $invoice): array => $this->invoiceArray($invoice)),
            'meta' => [
                'total' => $invoices->total(),
                'per_page' => $invoices->perPage(),
                'current_page' => $invoices->currentPage(),
                'last_page' => $invoices->lastPage(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules(true));
        $data = $this->applyDefaults($data);
        $computed = $this->computeBilling($data);
        $status = $data['status'];
        $amountPaid = in_array($status, ['paid', 'completed'], true)
            ? $computed['total']
            : (int) ($data['amount_paid'] ?? 0);
        $amountPaid = min(max(0, $amountPaid), $computed['total']);

        $invoice = Invoice::create(array_merge($data, [
            'public_id' => 'inv_'.Str::lower(Str::random(10)),
            'invoice_number' => $this->nextDocumentNumber(Invoice::class, 'invoice_number', 'INV'),
            'items' => $computed['items'],
            'subtotal' => $computed['subtotal'],
            'tax_rate' => $computed['tax_rate'],
            'tax_amount' => $computed['tax_amount'],
            'discount' => $computed['discount'],
            'discount_type' => $computed['discount_type'],
            'total_amount' => $computed['total'],
            'amount_paid' => $amountPaid,
            'balance_due' => $computed['total'] - $amountPaid,
            'paid_at' => in_array($status, ['paid', 'completed'], true) ? now() : null,
            'created_by' => $request->user()?->id,
            'updated_by' => $request->user()?->id,
        ]));

        $this->auditPlatform($request, 'platform.invoice.created', $invoice->public_id);

        return response()->json(['data' => $this->invoiceArray($invoice)], 201);
    }

    public function show(string $publicId): JsonResponse
    {
        $invoice = Invoice::where('public_id', $publicId)->firstOrFail();

        return response()->json(['data' => $this->invoiceArray($invoice)]);
    }

    public function update(Request $request, string $publicId): JsonResponse
    {
        $invoice = Invoice::where('public_id', $publicId)->firstOrFail();
        $data = $request->validate($this->rules(false));
        $merged = array_merge($invoice->toArray(), $data);
        $computed = $this->computeBilling($merged);
        $status = $data['status'] ?? $invoice->status;

        $amountPaid = array_key_exists('amount_paid', $data)
            ? (int) $data['amount_paid']
            : (int) $invoice->amount_paid;
        if (in_array($status, ['paid', 'completed'], true)) {
            $amountPaid = $computed['total'];
        }
        $amountPaid = min(max(0, $amountPaid), $computed['total']);

        $fillable = [
            'customer_name', 'customer_email', 'customer_phone', 'customer_location',
            'client_account_number', 'plan_name', 'plan_price', 'plan_speed', 'features',
            'connection_type', 'invoice_date', 'due_date', 'status', 'payment_method',
            'payment_terms', 'notes', 'terms', 'payment_history', 'billing_cycle',
            'next_billing_date', 'sent_to_customer', 'last_sent_at', 'send_count',
        ];

        $update = [];
        foreach ($fillable as $field) {
            if (array_key_exists($field, $data)) {
                $update[$field] = $data[$field];
            }
        }

        $update = array_merge($update, [
            'items' => $computed['items'],
            'subtotal' => $computed['subtotal'],
            'tax_rate' => $computed['tax_rate'],
            'tax_amount' => $computed['tax_amount'],
            'discount' => $computed['discount'],
            'discount_type' => $computed['discount_type'],
            'total_amount' => $computed['total'],
            'amount_paid' => $amountPaid,
            'balance_due' => $computed['total'] - $amountPaid,
            'paid_at' => in_array($status, ['paid', 'completed'], true)
                ? ($data['paid_at'] ?? $invoice->paid_at ?? now())
                : null,
            'updated_by' => $request->user()?->id,
        ]);

        $invoice->update($update);
        $this->auditPlatform($request, 'platform.invoice.updated', $invoice->public_id);

        return response()->json(['data' => $this->invoiceArray($invoice->refresh())]);
    }

    public function markPaid(Request $request, string $publicId): JsonResponse
    {
        $invoice = Invoice::where('public_id', $publicId)->firstOrFail();
        $request->validate([
            'payment_method' => ['sometimes', 'string', 'in:'.implode(',', self::METHODS)],
            'payment_reference' => ['sometimes', 'nullable', 'string', 'max:120'],
        ]);

        $history = $invoice->payment_history ?? [];
        $history[] = [
            'amount' => $invoice->total_amount - $invoice->amount_paid,
            'method' => $request->input('payment_method', $invoice->payment_method),
            'reference' => $request->input('payment_reference'),
            'date' => now()->toIso8601String(),
        ];

        $invoice->update([
            'status' => 'paid',
            'amount_paid' => $invoice->total_amount,
            'balance_due' => 0,
            'paid_at' => now(),
            'payment_history' => $history,
            'updated_by' => $request->user()?->id,
        ]);

        $this->auditPlatform($request, 'platform.invoice.paid', $invoice->public_id);

        return response()->json(['data' => $this->invoiceArray($invoice->refresh())]);
    }

    public function destroy(Request $request, string $publicId): Response
    {
        $invoice = Invoice::where('public_id', $publicId)->firstOrFail();
        $invoice->delete();
        $this->auditPlatform($request, 'platform.invoice.deleted', $publicId);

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
            'connection_type' => 'Fiber Optic',
            'payment_method' => 'mobile_money',
            'payment_terms' => 'Due upon receipt',
            'billing_cycle' => 'monthly',
            'tax_rate' => 0,
            'discount' => 0,
            'discount_type' => 'none',
            'status' => 'draft',
            'invoice_date' => $today,
            'due_date' => now()->addDays(30)->toDateString(),
        ], $data);
    }

    /**
     * @return array<string, list<string>>
     */
    private function rules(bool $creating): array
    {
        $req = $creating ? 'required' : 'sometimes';

        return [
            'customer_name' => [$req, 'string', 'max:160'],
            'customer_email' => [$req, 'email', 'max:190'],
            'customer_phone' => ['sometimes', 'nullable', 'string', 'max:40'],
            'customer_location' => ['sometimes', 'nullable', 'string', 'max:190'],
            'client_account_number' => ['sometimes', 'nullable', 'string', 'max:60'],
            'plan_name' => ['sometimes', 'string', 'max:120'],
            'plan_price' => ['sometimes', 'integer', 'min:0'],
            'plan_speed' => ['sometimes', 'nullable', 'string', 'max:60'],
            'items' => ['sometimes', 'nullable', 'array'],
            'items.*.description' => ['required_with:items', 'string', 'max:200'],
            'items.*.quantity' => ['sometimes', 'integer', 'min:1'],
            'items.*.unit_price' => ['required_with:items', 'integer', 'min:0'],
            'features' => ['sometimes', 'nullable', 'array'],
            'features.*' => ['string', 'max:160'],
            'connection_type' => ['sometimes', 'string', 'max:60'],
            'invoice_date' => ['sometimes', 'date'],
            'due_date' => ['sometimes', 'date'],
            'status' => ['sometimes', 'string', 'in:'.implode(',', self::STATUSES)],
            'payment_method' => ['sometimes', 'string', 'in:'.implode(',', self::METHODS)],
            'payment_terms' => ['sometimes', 'string', 'max:120'],
            'tax_rate' => ['sometimes', 'numeric', 'min:0', 'max:100'],
            'discount' => ['sometimes', 'integer', 'min:0'],
            'discount_type' => ['sometimes', 'string', 'in:none,percentage,fixed'],
            'amount_paid' => ['sometimes', 'integer', 'min:0'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'terms' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'payment_history' => ['sometimes', 'nullable', 'array'],
            'billing_cycle' => ['sometimes', 'string', 'in:monthly,quarterly,annually,one_time'],
            'next_billing_date' => ['sometimes', 'nullable', 'date'],
            'paid_at' => ['sometimes', 'nullable', 'date'],
            'sent_to_customer' => ['sometimes', 'boolean'],
            'last_sent_at' => ['sometimes', 'nullable', 'date'],
            'send_count' => ['sometimes', 'integer', 'min:0'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function invoiceArray(Invoice $invoice): array
    {
        return [
            'id' => $invoice->public_id,
            'invoice_number' => $invoice->invoice_number,
            'customer_name' => $invoice->customer_name,
            'customer_email' => $invoice->customer_email,
            'customer_phone' => $invoice->customer_phone,
            'customer_location' => $invoice->customer_location,
            'client_account_number' => $invoice->client_account_number,
            'plan_name' => $invoice->plan_name,
            'plan_price' => $invoice->plan_price,
            'plan_speed' => $invoice->plan_speed,
            'items' => $invoice->items ?? [],
            'features' => $invoice->features ?? [],
            'connection_type' => $invoice->connection_type,
            'invoice_date' => $invoice->invoice_date?->toDateString(),
            'due_date' => $invoice->due_date?->toDateString(),
            'status' => $invoice->status,
            'payment_method' => $invoice->payment_method,
            'payment_terms' => $invoice->payment_terms,
            'subtotal' => $invoice->subtotal,
            'tax_rate' => $invoice->tax_rate,
            'tax_amount' => $invoice->tax_amount,
            'discount' => $invoice->discount,
            'discount_type' => $invoice->discount_type,
            'total_amount' => $invoice->total_amount,
            'amount_paid' => $invoice->amount_paid,
            'balance_due' => $invoice->balance_due,
            'notes' => $invoice->notes,
            'terms' => $invoice->terms,
            'paid_at' => $invoice->paid_at?->toIso8601String(),
            'payment_history' => $invoice->payment_history ?? [],
            'billing_cycle' => $invoice->billing_cycle,
            'next_billing_date' => $invoice->next_billing_date?->toDateString(),
            'sent_to_customer' => $invoice->sent_to_customer,
            'last_sent_at' => $invoice->last_sent_at?->toIso8601String(),
            'send_count' => $invoice->send_count,
            'created_at' => $invoice->created_at?->toIso8601String(),
            'updated_at' => $invoice->updated_at?->toIso8601String(),
        ];
    }
}
