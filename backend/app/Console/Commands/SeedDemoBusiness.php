<?php

namespace App\Console\Commands;

use App\Models\ApiKey;
use App\Models\AuditLog;
use App\Models\ComplianceDocument;
use App\Models\ComplianceProfile;
use App\Models\Customer;
use App\Models\Dispute;
use App\Models\JournalLine;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\PaymentLink;
use App\Models\Payout;
use App\Models\PayoutAccount;
use App\Models\Plan;
use App\Models\Product;
use App\Models\Refund;
use App\Models\Settlement;
use App\Models\Storefront;
use App\Models\Subaccount;
use App\Models\Subscriber;
use App\Models\Subscription;
use App\Models\Terminal;
use App\Models\TransferRecipient;
use App\Models\User;
use App\Models\WebhookDelivery;
use App\Models\WebhookEndpoint;
use App\Services\FeeService;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Fills one owner's business with realistic demo data so both dashboards can
 * be previewed with something in them: a completed, approved compliance
 * profile, two months of payments with the ledger lines a real callback
 * would post, settlements, transfers, refunds, disputes, subscriptions,
 * products and developer settings.
 *
 * It only touches the named owner's business, and refuses to run on one that
 * already has payments unless --fresh is passed, which first clears that
 * business's records (never its users or audit history).
 *
 *   php artisan icolink:demo-business grace@icolink.co.ke
 *   php artisan icolink:demo-business grace@icolink.co.ke --name="Wanjiru Organics" --fresh
 */
class SeedDemoBusiness extends Command
{
    protected $signature = 'icolink:demo-business
        {email : The business owner\'s sign-in email}
        {--name=Wanjiru Organics : Trading name for the business}
        {--days=60 : How many days of payment history to create}
        {--fresh : Clear the business\'s existing records first}';

    protected $description = 'Fill an owner\'s business with demo data for previewing the dashboards';

    /** Kenyan first and last names for the demo customers. */
    private const FIRST = ['amina', 'brian', 'cynthia', 'dennis', 'esther', 'felix', 'gladys', 'hassan', 'irene', 'james', 'kevin', 'lucy', 'mercy', 'njeri', 'otieno', 'purity', 'quincy', 'rose', 'samuel', 'tabitha', 'victor', 'wairimu', 'yusuf', 'zawadi'];

    private const LAST = ['achieng', 'barasa', 'chebet', 'kamau', 'kariuki', 'kiprono', 'mutua', 'mwangi', 'njoroge', 'odhiambo', 'omondi', 'wafula', 'wambui', 'wekesa'];

    private const MAIL = ['gmail.com', 'gmail.com', 'gmail.com', 'yahoo.com', 'outlook.com'];

    public function handle(FeeService $fees): int
    {
        $user = User::where('email', $this->argument('email'))->first();
        if ($user === null || $user->merchant_id === null) {
            $this->error('No business owner with that email.');

            return self::FAILURE;
        }
        if ($user->role !== 'admin') {
            $this->error("{$user->email} is a team member, not the business owner.");

            return self::FAILURE;
        }

        /** @var Merchant $merchant */
        $merchant = Merchant::findOrFail($user->merchant_id);
        $hasData = Payment::where('merchant_id', $merchant->id)->exists();
        if ($hasData && ! $this->option('fresh')) {
            $this->error("{$merchant->trading_name} already has payments. Pass --fresh to replace its records.");

            return self::FAILURE;
        }

        $name = trim((string) $this->option('name')) ?: 'Wanjiru Organics';
        $days = max(7, min(365, (int) $this->option('days')));

        Model::unguarded(function () use ($merchant, $user, $name, $days, $fees): void {
            DB::transaction(function () use ($merchant, $user, $name, $days, $fees): void {
                if ($this->option('fresh')) {
                    $this->clear($merchant);
                }
                $this->business($merchant, $user, $name);
                $customers = $this->customers($merchant, $days);
                $payments = $this->payments($merchant, $customers, $days, $fees);
                $this->refundsAndDisputes($merchant, $payments);
                $this->settlements($merchant, $payments);
                $this->transfers($merchant, $user);
                $this->billing($merchant, $customers);
                $this->commerce($merchant, $name);
                $this->developers($merchant, $user, $name);
                $this->audit($merchant, $user);
            });
        });

        $success = Payment::where('merchant_id', $merchant->id)->where('status', 'success');
        $this->info(sprintf(
            '%s (%s) now has %d payments, KES %s collected, for %s.',
            $name,
            $merchant->public_id,
            Payment::where('merchant_id', $merchant->id)->count(),
            number_format($success->sum('amount') / 100, 2),
            $user->email,
        ));

        return self::SUCCESS;
    }

    /** Removes the business's records, keeping its users and audit history. */
    private function clear(Merchant $merchant): void
    {
        $id = $merchant->id;
        WebhookDelivery::where('merchant_id', $id)->delete();
        WebhookEndpoint::where('merchant_id', $id)->delete();
        ApiKey::where('merchant_id', $id)->delete();
        JournalLine::where('merchant_id', $id)->delete();
        Refund::where('merchant_id', $id)->delete();
        Dispute::where('merchant_id', $id)->delete();
        Subscription::where('merchant_id', $id)->delete();
        Subscriber::where('merchant_id', $id)->delete();
        Plan::where('merchant_id', $id)->delete();
        DB::table('idempotency_keys')->where('merchant_id', $id)->delete();
        Payment::where('merchant_id', $id)->delete();
        Customer::where('merchant_id', $id)->delete();
        foreach ([Settlement::class, Payout::class, TransferRecipient::class, PayoutAccount::class, PaymentLink::class, Product::class, Storefront::class, Subaccount::class, Terminal::class] as $model) {
            $model::where('merchant_id', $id)->delete();
        }
    }

    /** Names the business and completes its compliance profile. */
    private function business(Merchant $merchant, User $user, string $name): void
    {
        $domain = Str::slug($name, '').'.co.ke';
        $owner = Str::title($user->name);

        $merchant->update([
            'trading_name' => $name,
            'legal_name' => "{$name} Limited",
            'email' => "hello@{$domain}",
            'phone' => '+254722418905',
            'country' => 'KE',
            'status' => 'active',
            'reviewed_at' => $merchant->reviewed_at ?? now(),
        ]);

        $profile = ComplianceProfile::updateOrCreate(['merchant_id' => $merchant->id], [
            'country' => 'KE',
            'industry' => 'retail',
            'category' => 'groceries',
            'trading_name' => $name,
            'legal_name' => "{$name} Limited",
            'size' => '6-20',
            'annual_volume' => '5m_20m',
            'description' => 'We grow and source organic fruit, vegetables, eggs and dairy from farms in Kiambu and deliver them across Nairobi. Customers order online or through WhatsApp and pay by M-Pesa, Airtel Money or card.',
            'business_type' => 'registered',
            'registration_type' => 'limited_company',
            'registration_number' => 'PVT-'.strtoupper(Str::random(8)),
            'registration_date' => '2021-03-15',
            'tax_pin' => 'P051'.random_int(100000, 999999).'K',
            'contact_name' => $owner,
            'contact_email' => $user->email,
            'contact_phone' => '+254722418905',
            'support_email' => "support@{$domain}",
            'dispute_email' => "disputes@{$domain}",
            'address' => 'Ruaka Square, Limuru Road',
            'city' => 'Ruaka',
            'county' => 'Kiambu',
            'postal_code' => '00618',
            'registered_address_same' => true,
            'website' => "https://{$domain}",
            'instagram' => '@'.Str::slug($name, ''),
            'settlement_method' => 'bank',
            'settlement_currency' => 'KES',
            'bank_name' => 'equity',
            'account_name' => "{$name} Limited",
            'account_number' => '0170298845123',
            'branch_code' => '068',
            'account_type' => 'current',
            'terms_accepted' => true,
            'privacy_accepted' => true,
            'aml_acknowledged' => true,
            'data_processing_accepted' => true,
            'signatory_name' => $owner,
            'signatory_title' => 'Director',
            'status' => 'approved',
            'submitted_at' => now()->subDays(3),
        ]);

        PayoutAccount::fromApplication($profile);

        // Start the owners and documents afresh on every run.
        $profile->documents->each->delete();
        $profile->people()->delete();

        [$first, $last] = str_contains($owner, ' ') ? explode(' ', $owner, 2) : [$owner, 'Wanjiru'];
        $director = $profile->people()->create([
            'role' => 'director_shareholder',
            'first_name' => $first,
            'last_name' => $last,
            'email' => $user->email,
            'phone' => '+254722418905',
            'dob' => '1990-04-12',
            'nationality' => 'Kenyan',
            'id_type' => 'national_id',
            'id_number' => '28417763',
            'kra_pin' => 'A012345678Z',
            'address' => 'Ruaka, Kiambu County',
            'ownership_percent' => 100,
            'is_pep' => false,
        ]);

        $this->demoDocument($profile, 'id_document', "{$owner} — national ID, front", $director->id);
        $this->demoDocument($profile, 'id_document_back', "{$owner} — national ID, back", $director->id);
        // The demo has a KRA PIN, so it carries the certificate it's now optional to upload.
        foreach ([...$profile->requiredDocuments(), 'kra_pin_certificate'] as $type) {
            $this->demoDocument($profile, $type, ComplianceDocument::BUSINESS_TYPES[$type]." — {$name} Limited");
        }
    }

    /** Stores a one-page placeholder PDF as one of the application's documents. */
    private function demoDocument(ComplianceProfile $profile, string $type, string $title, ?int $personId = null): void
    {
        $pdf = $this->placeholderPdf($title);
        $path = "compliance/{$profile->merchant_id}/demo-{$type}".($personId ? "-{$personId}" : '').'.pdf';
        Storage::disk('local')->put($path, $pdf);

        $profile->documents()->create([
            'compliance_person_id' => $personId,
            'type' => $type,
            'path' => $path,
            'original_name' => Str::slug($title).'.pdf',
            'mime_type' => 'application/pdf',
            'size' => strlen($pdf),
        ]);
    }

    /** A minimal, valid one-page PDF that says what it stands in for. */
    private function placeholderPdf(string $title): string
    {
        $escape = fn (string $text): string => str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $text);
        $stream = 'BT /F1 18 Tf 72 720 Td ('.$escape($title).') Tj /F1 11 Tf 0 -28 Td '
            .'(Demo document created by icolink:demo-business. Not a real record.) Tj ET';

        $objects = [
            '<< /Type /Catalog /Pages 2 0 R >>',
            '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
            '<< /Length '.strlen($stream)." >>\nstream\n{$stream}\nendstream",
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        ];

        $pdf = "%PDF-1.4\n";
        $offsets = [];
        foreach ($objects as $i => $body) {
            $offsets[] = strlen($pdf);
            $pdf .= ($i + 1)." 0 obj\n{$body}\nendobj\n";
        }
        $xref = strlen($pdf);
        $pdf .= 'xref'."\n0 ".(count($objects) + 1)."\n0000000000 65535 f \n";
        foreach ($offsets as $offset) {
            $pdf .= sprintf("%010d 00000 n \n", $offset);
        }

        return $pdf.'trailer'."\n<< /Size ".(count($objects) + 1)." /Root 1 0 R >>\nstartxref\n{$xref}\n%%EOF\n";
    }

    /** @return list<Customer> */
    private function customers(Merchant $merchant, int $days): array
    {
        $customers = [];
        $used = [];
        while (count($customers) < 28) {
            $first = self::FIRST[array_rand(self::FIRST)];
            $last = self::LAST[array_rand(self::LAST)];
            $email = "{$first}.{$last}@".self::MAIL[array_rand(self::MAIL)];
            if (isset($used[$email])) {
                continue;
            }
            $used[$email] = true;
            $customers[] = Customer::create([
                'merchant_id' => $merchant->id,
                'email' => $email,
                'phone' => '+2547'.random_int(10, 99).random_int(100000, 999999),
                'first_seen' => now()->subDays(random_int($days, $days + 200))->toDateString(),
                'payments_count' => 0,
                'lifetime_spend' => 0,
                'created_at' => now()->subDays(random_int($days, $days + 200)),
            ]);
        }

        return $customers;
    }

    /**
     * Two months of checkouts: mostly successful M-Pesa, some cards and
     * Airtel Money, with failures and abandoned checkouts in realistic
     * proportions. Successful ones carry the same ledger lines the M-Pesa
     * callback posts, so the balance and its history add up.
     *
     * @param  list<Customer>  $customers
     * @return list<Payment>
     */
    private function payments(Merchant $merchant, array $customers, int $days, FeeService $fees): array
    {
        $payments = [];
        $n = 0;
        $today = CarbonImmutable::now();

        for ($d = $days - 1; $d >= 0; $d--) {
            $day = $today->subDays($d)->startOfDay();
            // Busier towards the end of the month and at weekends.
            $count = random_int(3, 7) + ($day->isWeekend() ? 3 : 0) + ($day->day >= 25 ? 2 : 0);
            for ($i = 0; $i < $count; $i++) {
                $at = $day->addMinutes(random_int(7 * 60, 21 * 60 + 30));
                if ($at->isFuture()) {
                    $at = $today->subMinutes(random_int(5, 300));
                }
                $provider = $this->pick(['mpesa' => 64, 'card' => 22, 'airtel' => 14]);
                $status = $this->pick(['success' => 80, 'failed' => 12, 'pending' => 8]);
                $amount = $this->amount();
                $fee = $fees->forAmount($amount, $provider);
                $customer = $customers[array_rand($customers)];
                $n++;

                $payment = Payment::create([
                    'merchant_id' => $merchant->id,
                    // An approved business: this is live money.
                    'livemode' => true,
                    'customer_id' => $customer->id,
                    'reference' => sprintf('WO-%s-%03d', $at->format('ymd'), $n),
                    'provider_reference' => $this->providerReference($provider),
                    'amount' => $amount,
                    'fee_amount' => $fee,
                    'net_amount' => $amount - $fee,
                    'currency' => 'KES',
                    'provider' => $provider,
                    'status' => $status,
                    'paid_at' => $status === 'success' ? $at->addMinute() : null,
                    'meta' => ['email' => $customer->email],
                    'created_at' => $at,
                    'updated_at' => $at->addSeconds(random_int(20, 90)),
                ]);

                $this->ledger($merchant, $payment, $at, [
                    ['clearing', $amount, 0, "Clearing for {$payment->reference}"],
                    ["{$provider}_suspense", 0, $amount, "Provider suspense for {$payment->reference}"],
                ]);
                if ($status === 'success') {
                    $this->ledger($merchant, $payment, $at->addMinute(), [
                        ["{$provider}_suspense", $amount, 0, "Release {$payment->reference}"],
                        ['merchant_balance', 0, $amount - $fee, "Net settlement {$payment->reference}"],
                        ['revenue_fees', 0, $fee, "Fee revenue {$payment->reference}"],
                    ]);
                    $customer->payments_count++;
                    $customer->lifetime_spend += $amount;
                }
                $payments[] = $payment;
            }
        }

        foreach ($customers as $customer) {
            $customer->save();
        }

        return $payments;
    }

    /**
     * One settlement per trading day. Older days are paid out, which moves
     * the money off the balance; the last two days are still pending.
     *
     * @param  list<Payment>  $payments
     */
    private function settlements(Merchant $merchant, array $payments): void
    {
        $byDay = [];
        foreach ($payments as $p) {
            if ($p->status === 'success') {
                $byDay[$p->created_at->toDateString()][] = $p;
            }
        }
        $today = now()->toDateString();
        ksort($byDay);

        // As SettlementService does: a day's net is paid out only as far as
        // the balance still holds it after refunds, less what later days
        // (still to be settled) will need.
        $balance = (int) JournalLine::where('merchant_id', $merchant->id)
            ->where('livemode', true)
            ->where('account', 'merchant_balance')
            ->selectRaw('COALESCE(SUM(credit), 0) - COALESCE(SUM(debit), 0) as b')
            ->value('b');
        $netOf = fn (array $list): int => array_sum(array_map(fn (Payment $p) => $p->net_amount, $list));
        $laterNet = array_sum(array_map($netOf, $byDay));

        foreach ($byDay as $day => $list) {
            $dayNet = $netOf($list);
            $laterNet -= $dayNet;
            if ($day === $today) {
                continue;
            }
            $gross = array_sum(array_map(fn (Payment $p) => $p->amount, $list));
            $fee = array_sum(array_map(fn (Payment $p) => $p->fee_amount, $list));
            $payable = max(0, min($dayNet, $balance - $laterNet));
            $balance -= $payable;
            $age = now()->startOfDay()->diffInDays(CarbonImmutable::parse($day));
            // The latest two are still on their way to the bank; one with
            // nothing left to pay is done at once.
            $status = $payable > 0 && abs($age) <= 2 ? 'processing' : 'settled';
            $at = CarbonImmutable::parse($day)->addDay()->setTime(9, 30);
            $account = $merchant->primaryPayoutAccount();

            $settlement = Settlement::create([
                'merchant_id' => $merchant->id,
                'payout_account_id' => $account?->id,
                'public_id' => 'stl_'.Str::lower(Str::random(10)),
                'period' => $day,
                'gross' => $gross,
                'fees' => $fee,
                'deductions' => $dayNet - $payable,
                'net' => $payable,
                'currency' => 'KES',
                'status' => $status,
                'settled_at' => $status === 'settled' ? $at->addHours(2) : null,
                // Paid into a bank account: an operator sends it and confirms.
                'dispatched_at' => $status === 'processing' ? $at : null,
                'awaiting_operator' => $status === 'processing',
                'created_at' => $at,
                'updated_at' => $at,
            ]);
            Payment::whereIn('id', array_map(fn (Payment $p) => $p->id, $list))->update(['settlement_id' => $settlement->id]);

            $to = $account?->describe() ?? 'the bank';
            if ($payable === 0) {
                continue;
            }
            $this->ledger($merchant, null, $at, [
                ['merchant_balance', $settlement->net, 0, "Settlement {$settlement->public_id} to {$to}"],
                ['settlements_in_transit', 0, $settlement->net, "Settlement {$settlement->public_id} to {$to}"],
            ]);
            if ($status === 'settled') {
                $this->ledger($merchant, null, $at->addHours(2), [
                    ['settlements_in_transit', $settlement->net, 0, "Settlement {$settlement->public_id} paid to {$to}"],
                    ['bank_settlements', 0, $settlement->net, "Settlement {$settlement->public_id} paid to {$to}"],
                ]);
            }
        }
    }

    /** @param  list<Payment>  $payments */
    private function refundsAndDisputes(Merchant $merchant, array $payments): void
    {
        $successful = array_values(array_filter($payments, fn (Payment $p) => $p->status === 'success'));
        shuffle($successful);

        $reasons = ['Customer changed their mind', 'Item out of stock', 'Duplicate order', 'Damaged on delivery', null];
        foreach (array_slice($successful, 0, 7) as $i => $payment) {
            $full = $i % 3 !== 0;
            $amount = $full ? $payment->amount : (int) round($payment->amount * 0.4, -2);
            $status = $i === 0 ? 'processing' : ($i === 6 ? 'failed' : 'success');
            $at = CarbonImmutable::parse($payment->created_at)->addHours(random_int(4, 60));
            if ($at->isFuture()) {
                $at = now()->subMinutes(30)->toImmutable();
            }

            $refund = Refund::create([
                'merchant_id' => $merchant->id,
                // An approved business: this is live money.
                'livemode' => true,
                'payment_id' => $payment->id,
                'public_id' => 'rfd_'.Str::lower(Str::random(10)),
                'amount' => $amount,
                'currency' => 'KES',
                'type' => $full ? 'full' : 'partial',
                'status' => $status,
                'reason' => $reasons[$i % count($reasons)],
                'created_at' => $at,
                'updated_at' => $at,
            ]);
            if ($status === 'success') {
                $this->ledger($merchant, $payment, $at, [
                    ['merchant_balance', $amount, 0, "Refund {$refund->public_id} for {$payment->reference}"],
                    ['refunds_payable', 0, $amount, "Refund {$refund->public_id} for {$payment->reference}"],
                ]);
            }
        }

        $disputes = [
            ['needs_response', 'Product not received', 2],
            ['needs_response', 'Duplicate charge', 5],
            ['under_review', 'Fraudulent transaction', null],
            ['won', 'Product not as described', null],
        ];
        foreach (array_slice($successful, 7, count($disputes)) as $i => $payment) {
            [$status, $reason, $respondIn] = $disputes[$i];
            $at = CarbonImmutable::parse($payment->created_at)->addDays(2);
            if ($at->isFuture()) {
                $at = now()->subHours(3)->toImmutable();
            }
            Dispute::create([
                'merchant_id' => $merchant->id,
                'payment_id' => $payment->id,
                'public_id' => 'dsp_'.Str::lower(Str::random(10)),
                'customer_email' => $payment->customer?->email ?? $payment->meta['email'] ?? null,
                'amount' => $payment->amount,
                'currency' => 'KES',
                'status' => $status,
                'reason' => $reason,
                'respond_by' => now()->addDays($respondIn ?? 7)->toDateString(),
                'evidence' => $status === 'needs_response' ? null : 'Signed delivery note and the rider\'s GPS log for the order.',
                'responded_at' => $status === 'needs_response' ? null : $at->addDay(),
                'created_at' => $at,
                'updated_at' => $at,
            ]);
        }
    }

    /** Transfers the business sent from its balance to suppliers. */
    private function transfers(Merchant $merchant, User $user): void
    {
        $balance = (int) JournalLine::where('merchant_id', $merchant->id)
            ->where('account', 'merchant_balance')
            ->selectRaw('COALESCE(SUM(credit), 0) - COALESCE(SUM(debit), 0) as b')
            ->value('b');

        $recipients = [];
        foreach ([
            ['Kiambu Fresh Farms', 'mpesa', '254722000411', null],
            ['Limuru Dairy Co-op', 'bank', '0170299004411', 'Equity Bank Kenya'],
            ['Rider pool: Mwangi', 'mpesa', '254711000932', null],
        ] as [$name, $type, $account, $bank]) {
            $recipients[] = TransferRecipient::create([
                'merchant_id' => $merchant->id,
                'public_id' => 'rcp_'.Str::lower(Str::random(12)),
                'name' => $name,
                'type' => $type,
                'account' => $account,
                'bank' => $bank,
            ]);
        }

        $sent = [
            [1_250_000, 0, 'success', 9],
            [3_400_000, 1, 'success', 6],
            [860_000, 2, 'failed', 4],
            [1_500_000, 0, 'processing', 0],
        ];
        foreach ($sent as [$amount, $to, $status, $ago]) {
            $recipient = $recipients[$to];
            $channel = $recipient->describe();
            // Never send more than the balance holds.
            if ($status !== 'failed' && $amount > $balance * 0.3) {
                $amount = (int) round($balance * 0.1, -2);
            }
            if ($amount <= 0) {
                continue;
            }
            $at = now()->subDays($ago)->setTime(random_int(9, 16), random_int(0, 59))->toImmutable();
            $payout = Payout::create([
                'merchant_id' => $merchant->id,
                // An approved business: this is live money.
                'livemode' => true,
                'requested_by' => $user->id,
                'recipient_id' => $recipient->id,
                'public_id' => 'po_'.Str::lower(Str::random(10)),
                'amount' => $amount,
                'currency' => 'KES',
                'channel' => $channel,
                'status' => $status,
                'settled_at' => $status === 'success' ? $at->addMinutes(3) : null,
                'failure_reason' => $status === 'failed' ? 'The recipient\'s M-Pesa account could not receive funds.' : null,
                'dispatched_at' => $at,
                'created_at' => $at,
                'updated_at' => $at,
            ]);
            if ($status !== 'failed') {
                $balance -= $amount;
                $this->ledger($merchant, null, $at, [
                    ['merchant_balance', $amount, 0, "Transfer {$payout->public_id} via {$channel}"],
                    ['transfers_out', 0, $amount, "Transfer {$payout->public_id} via {$channel}"],
                ]);
            }
        }
    }

    /** @param  list<Customer>  $customers */
    private function billing(Merchant $merchant, array $customers): void
    {
        $plans = [];
        foreach ([
            ['Weekly Veg Box', 480_000, 'monthly'],
            ['Family Fruit & Veg Box', 850_000, 'monthly'],
            ['Office Fruit Basket', 2_400_000, 'quarterly'],
        ] as [$name, $amount, $interval]) {
            $plans[] = Plan::create([
                'merchant_id' => $merchant->id,
                'public_id' => 'plan_'.Str::lower(Str::random(10)),
                'name' => $name,
                'amount' => $amount,
                'currency' => 'KES',
                'interval' => $interval,
                'status' => 'active',
                'subscribers_count' => 0,
                'created_at' => now()->subDays(random_int(50, 90)),
            ]);
        }

        $subscribed = array_slice($customers, 0, 12);
        foreach ($subscribed as $i => $customer) {
            $plan = $plans[$i % count($plans)];
            $status = $i === 3 || $i === 8 ? 'past_due' : ($i === 10 ? 'cancelled' : 'active');
            $since = now()->subDays(random_int(10, 80));

            Subscription::create([
                'merchant_id' => $merchant->id,
                'customer_id' => $customer->id,
                'plan_id' => $plan->id,
                'public_id' => 'subs_'.Str::lower(Str::random(10)),
                'status' => $status,
                'current_period_end' => $status === 'cancelled' ? null : now()->addDays(random_int(1, 28))->toDateString(),
                'cancel_at' => $status === 'cancelled' ? now()->subDays(4) : null,
                'created_at' => $since,
            ]);
            if ($status !== 'cancelled') {
                Subscriber::create([
                    'merchant_id' => $merchant->id,
                    'plan_id' => $plan->id,
                    'customer_email' => $customer->email,
                    'plan_name' => $plan->name,
                    'status' => $status,
                    'next_billing' => now()->addDays(random_int(1, 28))->toDateString(),
                    'created_at' => $since,
                ]);
                $plan->increment('subscribers_count');
            }
        }

        foreach ([
            ['Weekly veg box order', 250_000, 64, 'active'],
            ['Kiambu farm tour ticket', 150_000, 23, 'active'],
            ['Christmas hamper', 650_000, 41, 'expired'],
            ['Wholesale avocados (10kg)', 180_000, 12, 'active'],
        ] as [$title, $amount, $uses, $status]) {
            PaymentLink::create([
                'merchant_id' => $merchant->id,
                'public_id' => 'lnk_'.Str::lower(Str::random(10)),
                'title' => $title,
                'amount' => $amount,
                'currency' => 'KES',
                'uses' => $uses,
                'status' => $status,
                'expires_at' => $status === 'expired' ? now()->subDays(20)->toDateString() : now()->addDays(random_int(20, 90))->toDateString(),
                'created_at' => now()->subDays(random_int(15, 70)),
            ]);
        }
    }

    private function commerce(Merchant $merchant, string $name): void
    {
        foreach ([
            ['Hass Avocados (1kg)', 'Ripe Hass avocados from our Kiambu farm.', 25_000, true],
            ['Free-range Eggs (tray of 30)', 'Kienyeji eggs, collected the morning they ship.', 65_000, true],
            ['Sukuma Wiki Bunch', 'Freshly cut kale, about 500g.', 5_000, true],
            ['Organic Tomatoes (1kg)', 'Grown without pesticides.', 18_000, true],
            ['Fresh Milk (2 litres)', 'Pasteurised milk from grass-fed cows.', 22_000, true],
            ['Mango Juice (1 litre)', 'Cold-pressed apple mangoes, no added sugar.', 45_000, true],
            ['Brown Ugali Flour (2kg)', 'Stone-ground whole maize.', 32_000, true],
            ['Honey (500g)', 'Raw honey from Baringo. Back in stock next month.', 90_000, false],
        ] as [$product, $description, $price, $active]) {
            Product::create([
                'merchant_id' => $merchant->id,
                'public_id' => 'prod_'.Str::lower(Str::random(10)),
                'name' => $product,
                'description' => $description,
                'price' => $price,
                'currency' => 'KES',
                'active' => $active,
                'created_at' => now()->subDays(random_int(20, 80)),
            ]);
        }

        foreach ([["{$name} Shop", 'live', 7], ["{$name} Wholesale", 'draft', 3]] as [$store, $status, $count]) {
            Storefront::create([
                'merchant_id' => $merchant->id,
                'public_id' => 'store_'.Str::lower(Str::random(10)),
                'name' => $store,
                'slug' => Str::slug($store),
                'status' => $status,
                'products_count' => $count,
                'created_at' => now()->subDays(random_int(20, 60)),
            ]);
        }

        $domain = Str::slug($name, '').'.co.ke';
        foreach ([
            ["{$name} - Kiambu Farm", "farm@{$domain}", 'active'],
            ["{$name} - Westlands Shop", "westlands@{$domain}", 'active'],
            ['Baringo Honey Co-operative', 'accounts@baringohoney.co.ke', 'pending'],
        ] as [$sub, $email, $status]) {
            Subaccount::create([
                'merchant_id' => $merchant->id,
                'public_id' => 'sub_'.Str::lower(Str::random(10)),
                'name' => $sub,
                'email' => $email,
                'status' => $status,
                'created_at' => now()->subDays(random_int(10, 60)),
            ]);
        }

        foreach ([
            ['Front counter', 'Westlands shop', 'online', 4],
            ['Delivery rider 1', 'Nairobi deliveries', 'online', 25],
            ['Farm gate', 'Kiambu farm', 'offline', 60 * 26],
        ] as [$label, $location, $status, $minutesAgo]) {
            Terminal::create([
                'merchant_id' => $merchant->id,
                'public_id' => 'trm_'.Str::lower(Str::random(10)),
                'label' => $label,
                'location' => $location,
                'status' => $status,
                'last_seen_at' => now()->subMinutes($minutesAgo),
                'created_at' => now()->subDays(random_int(20, 60)),
            ]);
        }
    }

    private function developers(Merchant $merchant, User $user, string $name): void
    {
        foreach ([['Website checkout', 'live', 1], ['Staging', 'test', 3]] as [$label, $env, $usedDaysAgo]) {
            ApiKey::create([
                'merchant_id' => $merchant->id,
                'created_by' => $user->id,
                'label' => $label,
                'prefix' => "pk_{$env}_".Str::lower(Str::random(4)).'…',
                'key_hash' => Hash::make(Str::random(40)),
                'env' => $env,
                'status' => 'active',
                'last_used_at' => now()->subDays($usedDaysAgo),
                'created_at' => now()->subDays(40),
            ]);
        }

        $endpoint = WebhookEndpoint::create([
            'merchant_id' => $merchant->id,
            'url' => 'https://'.Str::slug($name, '').'.co.ke/api/icolink/webhooks',
            'secret' => 'whsec_'.Str::random(32),
            'status' => 'active',
            'created_at' => now()->subDays(40),
        ]);

        $payments = Payment::where('merchant_id', $merchant->id)
            ->whereIn('status', ['success', 'failed'])
            ->latest()
            ->take(12)
            ->get();
        foreach ($payments as $i => $payment) {
            $delivered = $i !== 2 && $i !== 7;
            WebhookDelivery::create([
                'merchant_id' => $merchant->id,
                'webhook_endpoint_id' => $endpoint->id,
                'event_id' => 'evt_'.Str::lower(Str::random(16)),
                'event' => "payment.{$payment->status}",
                'payload' => ['reference' => $payment->reference, 'amount' => $payment->amount, 'currency' => 'KES'],
                'response_code' => $delivered ? 200 : 503,
                'attempts' => $delivered ? 1 : 3,
                'status' => $delivered ? 'delivered' : 'retrying',
                'created_at' => CarbonImmutable::parse($payment->updated_at)->addSeconds(2),
            ]);
        }
    }

    private function audit(Merchant $merchant, User $user): void
    {
        $refund = Refund::where('merchant_id', $merchant->id)->latest()->first();
        $link = PaymentLink::where('merchant_id', $merchant->id)->first();
        $key = ApiKey::where('merchant_id', $merchant->id)->first();

        foreach ([
            ['compliance_submitted', $merchant->public_id, 3 * 24 * 60],
            ['merchant_approved', $merchant->public_id, 2 * 24 * 60, 'operations@icolink.co.ke'],
            ['api_key_created', $key ? 'key_'.$key->id : null, 40 * 24 * 60],
            ['payment_link_created', $link?->public_id, 30 * 24 * 60],
            ['refund_created', $refund?->public_id, 26 * 60],
            ['settings_updated', $merchant->public_id, 5 * 60],
            ['login_success', null, 45],
        ] as $row) {
            [$action, $resource, $minutesAgo] = $row;
            $at = now()->subMinutes($minutesAgo);
            AuditLog::create([
                'merchant_id' => $merchant->id,
                'user_id' => isset($row[3]) ? null : $user->id,
                'actor' => $row[3] ?? $user->email,
                'action' => $action,
                'resource' => $resource,
                'ip' => '41.90.'.random_int(1, 254).'.'.random_int(1, 254),
                'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0',
                'created_at' => $at,
                'updated_at' => $at,
            ]);
        }
    }

    /**
     * Posts balanced journal lines at a given time.
     *
     * @param  list<array{0: string, 1: int, 2: int, 3: string}>  $lines  account, debit, credit, narration
     */
    private function ledger(Merchant $merchant, ?Payment $payment, CarbonImmutable $at, array $lines): void
    {
        $debit = array_sum(array_column($lines, 1));
        $credit = array_sum(array_column($lines, 2));
        if ($debit <= 0 || $debit !== $credit) {
            throw new \LogicException('Journal lines must balance with a positive total.');
        }
        foreach ($lines as [$account, $dr, $cr, $narration]) {
            JournalLine::create([
                'merchant_id' => $merchant->id,
                // An approved business: this is live money.
                'livemode' => true,
                'payment_id' => $payment?->id,
                'account' => $account,
                'debit' => $dr,
                'credit' => $cr,
                'currency' => 'KES',
                'narration' => $narration,
                'created_at' => $at,
                'updated_at' => $at,
            ]);
        }
    }

    /** A basket size in cents: mostly small grocery orders, a few wholesale ones. */
    private function amount(): int
    {
        $shillings = match ($this->pick(['small' => 55, 'medium' => 35, 'large' => 10])) {
            'small' => random_int(35, 180) * 10,
            'medium' => random_int(20, 90) * 100,
            default => random_int(10, 45) * 1000,
        };

        return $shillings * 100;
    }

    private function providerReference(string $provider): string
    {
        return match ($provider) {
            'card' => 'ch_'.Str::lower(Str::random(14)),
            'airtel' => 'MP'.random_int(100000000, 999999999),
            default => 'S'.Str::upper(Str::random(9)),
        };
    }

    /**
     * Picks a key with the given relative weights.
     *
     * @param  array<string, int>  $weights
     */
    private function pick(array $weights): string
    {
        $roll = random_int(1, array_sum($weights));
        foreach ($weights as $key => $weight) {
            $roll -= $weight;
            if ($roll <= 0) {
                return $key;
            }
        }

        return array_key_first($weights);
    }
}
