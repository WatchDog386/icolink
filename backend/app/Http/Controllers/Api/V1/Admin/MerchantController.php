<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ComplianceDocumentResource;
use App\Http\Resources\Api\V1\CompliancePersonResource;
use App\Models\AuditLog;
use App\Models\ComplianceDocument;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\PayoutAccount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Every merchant on the gateway, for the operator console.
 *
 * Status changes are written to the audit log, because suspending a merchant
 * stops them taking money and someone will eventually need to know who did
 * it and when.
 */
class MerchantController extends Controller
{
    /** Statuses an operator may move a merchant between. */
    private const STATUSES = ['pending', 'active', 'suspended', 'rejected'];

    /** Decisions that must come with something the applicant can act on. */
    private const NEEDS_REASON = ['rejected', 'suspended'];

    /**
     * Application statuses a merchant may go live from: submitted and waiting
     * for review, or approved before a suspension. KYC gates going live, so a
     * draft, a declined application or none at all never gets there.
     */
    private const CAN_GO_LIVE_FROM = ['in_review', 'approved'];

    public function index(Request $request): JsonResponse
    {
        $query = Merchant::query()->withCount('users');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->where('trading_name', 'like', "%{$search}%")
                    ->orWhere('legal_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('public_id', 'like', "%{$search}%");
            });
        }

        $merchants = $query->latest()->paginate($this->perPage($request, 25));

        // Settled volume per merchant, fetched in one query rather than per row.
        $totals = Payment::where('livemode', true)->where('status', 'success')
            ->whereIn('merchant_id', $merchants->pluck('id'))
            ->selectRaw('merchant_id, SUM(amount) as volume, SUM(fee_amount) as fees, COUNT(*) as count')
            ->groupBy('merchant_id')
            ->get()
            ->keyBy('merchant_id');

        return response()->json([
            'data' => $merchants->getCollection()->map(fn (Merchant $m): array => [
                'id' => $m->public_id,
                'trading_name' => $m->trading_name,
                'legal_name' => $m->legal_name,
                'email' => $m->email,
                'country' => $m->country,
                'status' => $m->status,
                'users_count' => $m->users_count,
                'volume' => (int) ($totals[$m->id]->volume ?? 0),
                'fees' => (int) ($totals[$m->id]->fees ?? 0),
                'transactions' => (int) ($totals[$m->id]->count ?? 0),
                'created_at' => $m->created_at,
            ]),
            'meta' => [
                'total' => $merchants->total(),
                'per_page' => $merchants->perPage(),
                'current_page' => $merchants->currentPage(),
                'last_page' => $merchants->lastPage(),
            ],
        ]);
    }

    public function show(string $publicId): JsonResponse
    {
        $merchant = Merchant::where('public_id', $publicId)
            ->with(['users', 'complianceProfile.people.documents', 'complianceProfile.documents', 'reviewer:id,name,email'])
            ->firstOrFail();
        $profile = $merchant->complianceProfile;

        $payments = Payment::where('merchant_id', $merchant->id)->where('livemode', true);

        return response()->json([
            'id' => $merchant->public_id,
            'trading_name' => $merchant->trading_name,
            'legal_name' => $merchant->legal_name,
            'email' => $merchant->email,
            'phone' => $merchant->phone,
            'country' => $merchant->country,
            'status' => $merchant->status,
            'review_notes' => $merchant->review_notes,
            'reviewed_at' => $merchant->reviewed_at,
            'reviewed_by' => $merchant->reviewer?->email,
            'created_at' => $merchant->created_at,
            // The KYC application itself, so it can be read before a decision.
            'application' => $profile === null ? null : [
                'status' => $profile->status,
                'submitted_at' => $profile->submitted_at,
                // Still outstanding, so an operator can see why it isn't complete.
                'missing' => $profile->missingFields(),
                'business' => [
                    'trading_name' => $profile->trading_name,
                    'legal_name' => $profile->legal_name,
                    'business_type' => $profile->business_type,
                    'registration_type' => $profile->registration_type,
                    'registration_number' => $profile->registration_number,
                    'registration_date' => $profile->registration_date?->toDateString(),
                    'tax_pin' => $profile->tax_pin,
                    'vat_number' => $profile->vat_number,
                    'industry' => $profile->industry,
                    'category' => $profile->category,
                    'size' => $profile->size,
                    'annual_volume' => $profile->annual_volume,
                    'description' => $profile->description,
                    'country' => $profile->country,
                ],
                'contact' => [
                    'name' => $profile->contact_name,
                    'email' => $profile->contact_email,
                    'phone' => $profile->contact_phone,
                    'support_email' => $profile->support_email,
                    'dispute_email' => $profile->dispute_email,
                    'address' => $profile->address,
                    'city' => $profile->city,
                    'county' => $profile->county,
                    'postal_code' => $profile->postal_code,
                    'registered_address' => $profile->registered_address_same === false
                        ? $profile->registered_address
                        : ($profile->registered_address_same ? 'Same as office address' : null),
                    'website' => $profile->website,
                    'twitter' => $profile->twitter,
                    'facebook' => $profile->facebook,
                    'instagram' => $profile->instagram,
                ],
                'people' => CompliancePersonResource::collection($profile->people)->resolve(),
                'documents' => ComplianceDocumentResource::collection(
                    $profile->documents->whereNull('compliance_person_id')->values(),
                )->resolve(),
                'settlement' => [
                    'method' => $profile->settlement_method,
                    'currency' => $profile->settlement_currency,
                    'bank_name' => $profile->bank_name,
                    'account_name' => $profile->account_name,
                    'account_number' => $profile->account_number,
                    'branch_code' => $profile->branch_code,
                    'account_type' => $profile->account_type,
                    'mpesa_number' => $profile->mpesa_number,
                ],
                'declarations' => [
                    'terms_accepted' => (bool) $profile->terms_accepted,
                    'privacy_accepted' => (bool) $profile->privacy_accepted,
                    'aml_acknowledged' => (bool) $profile->aml_acknowledged,
                    'data_processing_accepted' => (bool) $profile->data_processing_accepted,
                    'signatory_name' => $profile->signatory_name,
                    'signatory_title' => $profile->signatory_title,
                ],
            ],
            'volume' => (int) (clone $payments)->where('status', 'success')->sum('amount'),
            'fees' => (int) (clone $payments)->where('status', 'success')->sum('fee_amount'),
            'transactions' => (clone $payments)->count(),
            'users' => $merchant->users->map(fn ($u): array => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'two_factor_enabled' => (bool) $u->two_factor_enabled,
            ]),
        ]);
    }

    /**
     * Stream one document from a merchant's application for review.
     */
    public function document(string $publicId, int $documentId): StreamedResponse
    {
        $merchant = Merchant::where('public_id', $publicId)->with('complianceProfile')->firstOrFail();
        $profileId = $merchant->complianceProfile?->id;
        abort_if($profileId === null, 404);

        $document = ComplianceDocument::where('compliance_profile_id', $profileId)->findOrFail($documentId);

        return Storage::disk('local')->download($document->path, $document->original_name);
    }

    /**
     * Approve, decline, suspend or return a merchant to pending.
     *
     * Declining and suspending require a reason: the applicant has to be told
     * what was wrong and what to redo, and "computer says no" is not that.
     */
    public function updateStatus(Request $request, string $publicId): JsonResponse
    {
        $needsReason = in_array($request->input('status'), self::NEEDS_REASON, true);

        $data = $request->validate([
            'status' => ['required', 'string', 'in:'.implode(',', self::STATUSES)],
            'reason' => [$needsReason ? 'required' : 'nullable', 'string', 'min:10', 'max:2000'],
        ]);

        $merchant = Merchant::where('public_id', $publicId)->firstOrFail();

        if ($data['status'] === 'active'
            && ! in_array($merchant->complianceProfile?->status, self::CAN_GO_LIVE_FROM, true)) {
            throw ValidationException::withMessages([
                'status' => 'This merchant cannot go live until they submit their compliance application.',
            ]);
        }

        $before = $merchant->status;
        $merchant->update([
            'status' => $data['status'],
            'review_notes' => $data['reason'] ?? null,
            'reviewed_at' => now(),
            'reviewed_by' => $request->user()->id,
        ]);

        // Keep the owner's application in step: approving locks it, declining
        // hands it back to them to fix and resubmit.
        $profileStatus = match ($data['status']) {
            'active' => 'approved',
            'rejected' => 'rejected',
            default => null,
        };
        if ($profileStatus !== null) {
            $merchant->complianceProfile()->update(['status' => $profileStatus]);
        }

        // An approved business is paid into the account it applied with.
        if ($data['status'] === 'active' && $merchant->complianceProfile !== null) {
            PayoutAccount::fromApplication($merchant->complianceProfile);
        }

        AuditLog::create([
            'merchant_id' => $merchant->id,
            'user_id' => $request->user()->id,
            'actor' => $request->user()->email,
            'action' => 'platform.merchant.status',
            'resource' => "merchant:{$merchant->public_id} {$before}→{$data['status']}".(isset($data['reason']) ? " — {$data['reason']}" : ''),
            'ip' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'id' => $merchant->public_id,
            'status' => $merchant->status,
            'review_notes' => $merchant->review_notes,
            'reviewed_at' => $merchant->reviewed_at,
        ]);
    }
}
