<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\Admin\Concerns\AuditsPlatformChanges;
use App\Http\Controllers\Api\V1\Admin\Concerns\BillingCalculations;
use App\Http\Controllers\Controller;
use App\Mail\BillingDocumentMail;
use App\Models\ClientAccount;
use App\Models\Invoice;
use App\Models\Receipt;
use App\Models\ServiceRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ServiceRequestController extends Controller
{
    use AuditsPlatformChanges;
    use BillingCalculations;

    private const STATUSES = ['new', 'contacted', 'quoted', 'converted', 'closed'];

    private const INVOICE_STATUSES = ['draft', 'pending', 'sent', 'paid', 'partially_paid', 'overdue', 'cancelled', 'completed'];

    private const RECEIPT_STATUSES = ['draft', 'issued', 'paid', 'cancelled', 'refunded'];

    private const METHODS = ['cash', 'card', 'bank_transfer', 'mobile_money', 'cheque', 'other'];

    public function index(Request $request): JsonResponse
    {
        $query = ServiceRequest::query()->with(['package', 'clientAccount']);

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($source = $request->query('source')) {
            $query->where('source', $source);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->whereLike('name', "%{$search}%")
                    ->orWhereLike('phone', "%{$search}%")
                    ->orWhereLike('email', "%{$search}%")
                    ->orWhereLike('location', "%{$search}%")
                    ->orWhereLike('package_name', "%{$search}%")
                    ->orWhereLike('message', "%{$search}%");
            });
        }

        $requests = $query->latest()->paginate($this->perPage($request, 25));

        return response()->json([
            'data' => $requests->getCollection()->map(fn (ServiceRequest $item): array => $this->requestArray($item)),
            'meta' => [
                'total' => $requests->total(),
                'per_page' => $requests->perPage(),
                'current_page' => $requests->currentPage(),
                'last_page' => $requests->lastPage(),
            ],
        ]);
    }

    public function show(string $publicId): JsonResponse
    {
        $serviceRequest = ServiceRequest::with(['package', 'clientAccount'])
            ->where('public_id', $publicId)->firstOrFail();

        return response()->json(['data' => $this->requestArray($serviceRequest)]);
    }

    public function update(Request $request, string $publicId): JsonResponse
    {
        $serviceRequest = ServiceRequest::with(['package', 'clientAccount'])
            ->where('public_id', $publicId)->firstOrFail();

        $data = $request->validate([
            'status' => ['sometimes', 'string', Rule::in(self::STATUSES)],
            'admin_notes' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ]);

        $status = $data['status'] ?? $serviceRequest->status;
        $update = $data;
        if (in_array($status, ['contacted', 'quoted', 'converted'], true) && ! $serviceRequest->contacted_at) {
            $update['contacted_at'] = now();
        }
        if ($status === 'closed') {
            $update['closed_at'] = $serviceRequest->closed_at ?? now();
        } elseif ($serviceRequest->closed_at) {
            $update['closed_at'] = null;
        }

        $serviceRequest->update($update);
        $this->auditPlatform($request, 'platform.request.updated', $serviceRequest->public_id);

        return response()->json(['data' => $this->requestArray($serviceRequest->refresh())]);
    }

    public function storeAccount(Request $request, string $publicId): JsonResponse
    {
        $serviceRequest = ServiceRequest::with(['package', 'clientAccount'])
            ->where('public_id', $publicId)->firstOrFail();

        $account = DB::transaction(function () use ($request, $serviceRequest): ClientAccount {
            if ($serviceRequest->client_account_id) {
                return $serviceRequest->clientAccount;
            }

            $period = 'ICL-'.now()->format('Ym').'-';
            $latest = ClientAccount::where('account_number', 'like', $period.'%')
                ->orderByDesc('account_number')->value('account_number');
            $sequence = $latest ? ((int) substr($latest, strlen($period))) + 1 : 1;

            $account = ClientAccount::create([
                'public_id' => 'acc_'.Str::lower(Str::random(10)),
                'account_number' => $period.str_pad((string) $sequence, 4, '0', STR_PAD_LEFT),
                'name' => $serviceRequest->name,
                'email' => $serviceRequest->email,
                'phone' => $serviceRequest->phone,
                'location' => $serviceRequest->location,
                'address' => $serviceRequest->address,
                'package_name' => $serviceRequest->package_name,
                'plan_speed' => $serviceRequest->plan_speed,
                'plan_price' => $serviceRequest->plan_price,
                'status' => 'active',
                'created_by' => $request->user()?->id,
                'updated_by' => $request->user()?->id,
            ]);

            $serviceRequest->update([
                'client_account_id' => $account->id,
                'status' => $serviceRequest->status === 'new' ? 'contacted' : $serviceRequest->status,
                'contacted_at' => $serviceRequest->contacted_at ?? now(),
            ]);

            return $account;
        });

        if ($account->wasRecentlyCreated) {
            $this->auditPlatform($request, 'platform.client_account.created', $account->public_id);
            $this->auditPlatform($request, 'platform.request.account_linked', $serviceRequest->public_id);
        }

        $serviceRequest->refresh()->load(['package', 'clientAccount']);

        return response()->json([
            'data' => $this->accountArray($account),
            'request' => $this->requestArray($serviceRequest),
        ], $account->wasRecentlyCreated ? 201 : 200);
    }

    public function storeInvoice(Request $request, string $publicId): JsonResponse
    {
        $serviceRequest = ServiceRequest::with(['package', 'clientAccount'])
            ->where('public_id', $publicId)->firstOrFail();

        $data = $request->validate($this->documentRules(true));
        $send = (bool) ($data['send'] ?? false);
        $account = $serviceRequest->clientAccount;

        $email = trim((string) ($data['customer_email'] ?? $account?->email ?? $serviceRequest->email ?? ''));
        if ($send && $email === '') {
            throw ValidationException::withMessages([
                'customer_email' => 'Add an email address before sending this invoice by email.',
            ]);
        }

        $planName = trim((string) ($data['plan_name'] ?? $serviceRequest->package_name ?? $account?->package_name ?? 'Custom'));
        $planPrice = array_key_exists('plan_price', $data)
            ? (int) $data['plan_price']
            : (int) ($serviceRequest->plan_price ?: ($account?->plan_price ?? 0));
        $planSpeed = $data['plan_speed'] ?? $serviceRequest->plan_speed ?? $account?->plan_speed;
        $rawItems = $data['items'] ?? null;
        if (! is_array($rawItems) || $rawItems === []) {
            $rawItems = [[
                'description' => trim($planName.($planSpeed ? ' — '.$planSpeed : '')),
                'quantity' => 1,
                'unit_price' => $planPrice,
            ]];
        }

        $today = now()->toDateString();
        $status = $data['status'] ?? 'draft';
        $payload = array_merge([
            'customer_name' => $data['customer_name'] ?? $account?->name ?? $serviceRequest->name,
            'customer_email' => $email,
            'customer_phone' => $data['customer_phone'] ?? $account?->phone ?? $serviceRequest->phone,
            'customer_location' => $data['customer_location'] ?? $account?->location ?? $serviceRequest->location,
            'client_account_number' => $data['client_account_number'] ?? $account?->account_number,
            'plan_name' => $planName,
            'plan_price' => $planPrice,
            'plan_speed' => $planSpeed,
            'items' => $rawItems,
            'features' => $data['features'] ?? $serviceRequest->package?->features ?? [],
            'connection_type' => $data['connection_type'] ?? 'Fiber Optic',
            'invoice_date' => $data['invoice_date'] ?? $today,
            'due_date' => $data['due_date'] ?? now()->addDays(30)->toDateString(),
            'status' => $status,
            'payment_method' => $data['payment_method'] ?? 'mobile_money',
            'payment_terms' => $data['payment_terms'] ?? 'Due upon receipt',
            'billing_cycle' => $data['billing_cycle'] ?? 'monthly',
            'tax_rate' => $data['tax_rate'] ?? 0,
            'discount' => $data['discount'] ?? 0,
            'discount_type' => $data['discount_type'] ?? 'none',
            'amount_paid' => $data['amount_paid'] ?? 0,
            'notes' => $data['notes'] ?? $serviceRequest->message,
            'terms' => $data['terms'] ?? null,
        ], $data);

        $computed = $this->computeBilling($payload);
        $amountPaid = in_array($status, ['paid', 'completed'], true)
            ? $computed['total']
            : (int) ($payload['amount_paid'] ?? 0);
        $amountPaid = min(max(0, $amountPaid), $computed['total']);

        $invoice = Invoice::create(array_merge($payload, [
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
        $this->auditPlatform($request, 'platform.request.invoice_created', $serviceRequest->public_id);
        $this->markRequestProgress($serviceRequest, 'quoted');

        $delivery = ['email_sent' => false, 'message' => 'Email was not requested.'];
        if ($send) {
            $delivery = $this->sendInvoiceEmail($invoice);
            if ($delivery['email_sent']) {
                $invoice->update([
                    'sent_to_customer' => true,
                    'last_sent_at' => now(),
                    'send_count' => $invoice->send_count + 1,
                    'status' => in_array($invoice->status, ['draft', 'pending'], true) ? 'sent' : $invoice->status,
                    'updated_by' => $request->user()?->id,
                ]);
            }
        }

        $serviceRequest->refresh()->load(['package', 'clientAccount']);

        return response()->json([
            'data' => $this->invoiceArray($invoice->refresh()),
            'delivery' => $delivery,
            'request' => $this->requestArray($serviceRequest),
        ], 201);
    }

    public function storeReceipt(Request $request, string $publicId): JsonResponse
    {
        $serviceRequest = ServiceRequest::with(['package', 'clientAccount'])
            ->where('public_id', $publicId)->firstOrFail();

        $data = $request->validate($this->documentRules(false));
        $send = (bool) ($data['send'] ?? false);
        $account = $serviceRequest->clientAccount;
        $invoice = null;
        if (! empty($data['invoice_id'])) {
            $invoice = Invoice::where('public_id', $data['invoice_id'])->firstOrFail();
        }

        $email = trim((string) ($data['customer_email'] ?? $invoice?->customer_email ?? $account?->email ?? $serviceRequest->email ?? ''));
        if ($send && $email === '') {
            throw ValidationException::withMessages([
                'customer_email' => 'Add an email address before sending this receipt by email.',
            ]);
        }

        $planName = trim((string) ($data['plan_name'] ?? $invoice?->plan_name ?? $serviceRequest->package_name ?? $account?->package_name ?? 'Custom'));
        $planPrice = array_key_exists('plan_price', $data)
            ? (int) $data['plan_price']
            : (int) ($invoice?->plan_price ?? $serviceRequest->plan_price ?: ($account?->plan_price ?? 0));
        $planSpeed = $data['plan_speed'] ?? $invoice?->plan_speed ?? $serviceRequest->plan_speed ?? $account?->plan_speed;
        $rawItems = $data['items'] ?? ($invoice?->items ?? null);
        if (! is_array($rawItems) || $rawItems === []) {
            $rawItems = [[
                'description' => trim($planName.($planSpeed ? ' — '.$planSpeed : '')),
                'quantity' => 1,
                'unit_price' => $planPrice,
            ]];
        }

        $today = now()->toDateString();
        $status = $data['status'] ?? 'issued';
        $payload = array_merge([
            'invoice_id' => $invoice?->id,
            'invoice_number' => $invoice?->invoice_number,
            'customer_name' => $data['customer_name'] ?? $invoice?->customer_name ?? $account?->name ?? $serviceRequest->name,
            'customer_email' => $email,
            'customer_phone' => $data['customer_phone'] ?? $invoice?->customer_phone ?? $account?->phone ?? $serviceRequest->phone,
            'customer_location' => $data['customer_location'] ?? $invoice?->customer_location ?? $account?->location ?? $serviceRequest->location,
            'items' => $rawItems,
            'payment_method' => $data['payment_method'] ?? $invoice?->payment_method ?? 'mobile_money',
            'payment_date' => $data['payment_date'] ?? $today,
            'receipt_date' => $data['receipt_date'] ?? $today,
            'status' => $status,
            'service_description' => $data['service_description'] ?? trim($planName.' - '.($invoice?->billing_cycle ?? $data['billing_cycle'] ?? 'monthly')),
            'plan_name' => $planName,
            'plan_price' => $planPrice,
            'plan_speed' => $planSpeed,
            'notes' => $data['notes'] ?? $invoice?->notes ?? $serviceRequest->message,
            'terms' => $data['terms'] ?? $invoice?->terms,
            'payment_reference' => $data['payment_reference'] ?? null,
            'transaction_id' => $data['transaction_id'] ?? null,
            'bank_reference' => $data['bank_reference'] ?? null,
            'tax_rate' => $data['tax_rate'] ?? $invoice?->tax_rate ?? 0,
            'discount' => $data['discount'] ?? $invoice?->discount ?? 0,
            'discount_type' => $data['discount_type'] ?? $invoice?->discount_type ?? 'none',
            'amount_paid' => $data['amount_paid'] ?? 0,
        ], $data);

        $computed = $this->computeBilling($payload);
        $amountPaid = $status === 'paid'
            ? $computed['total']
            : (int) ($payload['amount_paid'] ?? 0);
        $amountPaid = min(max(0, $amountPaid), $computed['total']);

        $receipt = Receipt::create(array_merge($payload, [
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
        $this->auditPlatform($request, 'platform.request.receipt_created', $serviceRequest->public_id);
        $this->markRequestProgress($serviceRequest, 'converted');

        $delivery = ['email_sent' => false, 'message' => 'Email was not requested.'];
        if ($send) {
            $delivery = $this->sendReceiptEmail($receipt);
            if ($delivery['email_sent']) {
                $receipt->update([
                    'sent_to_customer' => true,
                    'sent_via_email' => true,
                    'sent_at' => now(),
                    'send_count' => $receipt->send_count + 1,
                    'updated_by' => $request->user()?->id,
                ]);
            }
        }

        $serviceRequest->refresh()->load(['package', 'clientAccount']);
        $receipt->load('invoice:id,public_id');

        return response()->json([
            'data' => $this->receiptArray($receipt->refresh()->load('invoice:id,public_id')),
            'delivery' => $delivery,
            'request' => $this->requestArray($serviceRequest),
        ], 201);
    }

    private function markRequestProgress(ServiceRequest $serviceRequest, string $status): void
    {
        if ($serviceRequest->status === 'closed') {
            return;
        }

        $serviceRequest->update([
            'status' => $status,
            'contacted_at' => $serviceRequest->contacted_at ?? now(),
        ]);
    }

    /**
     * @return array<string, list<mixed>>
     */
    private function documentRules(bool $invoice): array
    {
        $rules = [
            'send' => ['sometimes', 'boolean'],
            'customer_name' => ['sometimes', 'string', 'max:160'],
            'customer_email' => ['sometimes', 'nullable', 'email', 'max:190'],
            'customer_phone' => ['sometimes', 'nullable', 'string', 'max:40'],
            'customer_location' => ['sometimes', 'nullable', 'string', 'max:190'],
            'items' => ['sometimes', 'nullable', 'array'],
            'items.*.description' => ['required_with:items', 'string', 'max:200'],
            'items.*.quantity' => ['sometimes', 'integer', 'min:1'],
            'items.*.unit_price' => ['required_with:items', 'integer', 'min:0'],
            'plan_name' => ['sometimes', 'nullable', 'string', 'max:120'],
            'plan_price' => ['sometimes', 'integer', 'min:0'],
            'plan_speed' => ['sometimes', 'nullable', 'string', 'max:60'],
            'payment_method' => ['sometimes', 'string', Rule::in(self::METHODS)],
            'payment_terms' => ['sometimes', 'string', 'max:120'],
            'tax_rate' => ['sometimes', 'numeric', 'min:0', 'max:100'],
            'discount' => ['sometimes', 'integer', 'min:0'],
            'discount_type' => ['sometimes', 'string', 'in:none,percentage,fixed'],
            'amount_paid' => ['sometimes', 'integer', 'min:0'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'terms' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'billing_cycle' => ['sometimes', 'string', 'in:monthly,quarterly,annually,one_time'],
            'payment_reference' => ['sometimes', 'nullable', 'string', 'max:120'],
            'transaction_id' => ['sometimes', 'nullable', 'string', 'max:120'],
            'bank_reference' => ['sometimes', 'nullable', 'string', 'max:120'],
            'service_description' => ['sometimes', 'nullable', 'string', 'max:500'],
            'payment_date' => ['sometimes', 'date'],
            'receipt_date' => ['sometimes', 'date'],
        ];

        if ($invoice) {
            $rules += [
                'client_account_number' => ['sometimes', 'nullable', 'string', 'max:60'],
                'features' => ['sometimes', 'nullable', 'array'],
                'features.*' => ['string', 'max:160'],
                'connection_type' => ['sometimes', 'string', 'max:60'],
                'invoice_date' => ['sometimes', 'date'],
                'due_date' => ['sometimes', 'date'],
                'status' => ['sometimes', 'string', Rule::in(self::INVOICE_STATUSES)],
            ];
        } else {
            $rules += [
                'invoice_id' => ['sometimes', 'nullable', 'string', 'max:60'],
                'status' => ['sometimes', 'string', Rule::in(self::RECEIPT_STATUSES)],
            ];
        }

        return $rules;
    }

    /**
     * @return array{email_sent: bool, message: string}
     */
    private function sendInvoiceEmail(Invoice $invoice): array
    {
        $body = "Your invoice {$invoice->invoice_number} is ready.\n\n"
            ."Amount due: KES ".number_format($invoice->total_amount / 100)."\n"
            ."Balance due: KES ".number_format($invoice->balance_due / 100)."\n"
            .'Due date: '.($invoice->due_date?->toDateString() ?? '—')."\n"
            .'Payment method: '.str_replace('_', ' ', (string) $invoice->payment_method)."\n\n"
            .'Please contact ICOLINK on 0703 126 213 if you have any questions.';

        return $this->sendMail(
            (string) $invoice->customer_email,
            (string) $invoice->customer_name,
            'invoice',
            (string) $invoice->invoice_number,
            $body,
        );
    }

    /**
     * @return array{email_sent: bool, message: string}
     */
    private function sendReceiptEmail(Receipt $receipt): array
    {
        $body = "Your receipt {$receipt->receipt_number} is ready.\n\n"
            .'Amount paid: KES '.number_format($receipt->amount_paid / 100)."\n"
            .'Total: KES '.number_format($receipt->total / 100)."\n"
            .'Balance: KES '.number_format($receipt->balance / 100)."\n"
            .'Payment date: '.($receipt->payment_date?->toDateString() ?? '—')."\n"
            .'Payment method: '.str_replace('_', ' ', (string) $receipt->payment_method)."\n\n"
            .'Thank you for choosing ICOLINK.';

        return $this->sendMail(
            (string) $receipt->customer_email,
            (string) $receipt->customer_name,
            'receipt',
            (string) $receipt->receipt_number,
            $body,
        );
    }

    /**
     * @return array{email_sent: bool, message: string}
     */
    private function sendMail(string $email, string $name, string $kind, string $number, string $body): array
    {
        try {
            Mail::to($email)->send(new BillingDocumentMail($kind, [
                'number' => $number,
                'customer_name' => $name,
            ], $body));

            return ['email_sent' => true, 'message' => 'Email sent to '.$email.'.'];
        } catch (\Throwable $e) {
            return ['email_sent' => false, 'message' => 'Email could not be sent: '.$e->getMessage()];
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function requestArray(ServiceRequest $serviceRequest): array
    {
        return [
            'id' => $serviceRequest->public_id,
            'source' => $serviceRequest->source,
            'name' => $serviceRequest->name,
            'phone' => $serviceRequest->phone,
            'email' => $serviceRequest->email,
            'location' => $serviceRequest->location,
            'address' => $serviceRequest->address,
            'reason' => $serviceRequest->reason,
            'topic' => $serviceRequest->topic,
            'message' => $serviceRequest->message,
            'package' => $serviceRequest->package ? [
                'id' => $serviceRequest->package->public_id,
                'name' => $serviceRequest->package->name,
                'speed_mbps' => $serviceRequest->package->speed_mbps,
                'price' => $serviceRequest->package->price,
            ] : null,
            'package_name' => $serviceRequest->package_name,
            'plan_speed' => $serviceRequest->plan_speed,
            'plan_price' => $serviceRequest->plan_price,
            'status' => $serviceRequest->status,
            'admin_notes' => $serviceRequest->admin_notes,
            'client_account' => $serviceRequest->clientAccount ? $this->accountArray($serviceRequest->clientAccount) : null,
            'contacted_at' => $serviceRequest->contacted_at?->toIso8601String(),
            'closed_at' => $serviceRequest->closed_at?->toIso8601String(),
            'created_at' => $serviceRequest->created_at?->toIso8601String(),
            'updated_at' => $serviceRequest->updated_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function accountArray(ClientAccount $account): array
    {
        return [
            'id' => $account->public_id,
            'account_number' => $account->account_number,
            'name' => $account->name,
            'email' => $account->email,
            'phone' => $account->phone,
            'location' => $account->location,
            'address' => $account->address,
            'package_name' => $account->package_name,
            'plan_speed' => $account->plan_speed,
            'plan_price' => $account->plan_price,
            'status' => $account->status,
            'created_at' => $account->created_at?->toIso8601String(),
            'updated_at' => $account->updated_at?->toIso8601String(),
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
