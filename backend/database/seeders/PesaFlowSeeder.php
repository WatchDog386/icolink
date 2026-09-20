<?php

namespace Database\Seeders;

use App\Models\ApiKey;
use App\Models\AuditLog;
use App\Models\ComplianceProfile;
use App\Models\Customer;
use App\Models\Dispute;
use App\Models\FxRate;
use App\Models\JournalLine;
use App\Models\Merchant;
use App\Models\Payment;
use App\Models\PaymentLink;
use App\Models\Payout;
use App\Models\Plan;
use App\Models\Product;
use App\Models\Refund;
use App\Models\Report;
use App\Models\Settlement;
use App\Models\Storefront;
use App\Models\Subaccount;
use App\Models\Subscriber;
use App\Models\Subscription;
use App\Models\Terminal;
use App\Models\User;
use App\Models\WebhookDelivery;
use App\Models\WebhookEndpoint;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Seeds a demo merchant whose data mirrors the dashboard fixtures in
 * the web app (src/lib/mock.ts) so every screen lights up on day one.
 */
class PesaFlowSeeder extends Seeder
{
    public function run(): void
    {
        $merchant = Merchant::factory()->create([
            'public_id' => 'mch_duka01',
            'trading_name' => 'Duka Fresh',
            'legal_name' => 'Duka Fresh Ltd',
            'email' => 'support@duka.co.ke',
            'phone' => '+254712345678',
            'country' => 'KE',
            'status' => 'active',
        ]);

        $owner = User::factory()->create([
            'name' => 'Grace Wanjiru',
            'email' => 'grace@pesaflow.io',
            'password' => Hash::make('password'),
            'merchant_id' => $merchant->id,
            'role' => 'admin',
        ]);

        ComplianceProfile::factory()->create([
            'merchant_id' => $merchant->id,
            'country' => 'KE',
            'industry' => 'digital',
            'category' => 'Web development and programming',
            'trading_name' => 'Invotech solutions',
            'size' => '1-5',
            'annual_volume' => 'KES 100,000',
            'business_type' => 'starter',
            'status' => 'in_review',
        ]);

        $customers = Customer::factory()->count(5)->create(['merchant_id' => $merchant->id]);

        $payments = Payment::factory()->count(24)->create([
            'merchant_id' => $merchant->id,
            'customer_id' => $customers->random()->id,
        ]);

        foreach ($payments->where('status', 'success') as $payment) {
            JournalLine::factory()->create([
                'merchant_id' => $merchant->id,
                'payment_id' => $payment->id,
                'account' => 'clearing',
                'debit' => $payment->amount,
                'credit' => 0,
                'currency' => $payment->currency,
                'narration' => "Clearing for {$payment->reference}",
            ]);
            JournalLine::factory()->create([
                'merchant_id' => $merchant->id,
                'payment_id' => $payment->id,
                'account' => 'mpesa_suspense',
                'debit' => 0,
                'credit' => $payment->amount,
                'currency' => $payment->currency,
                'narration' => "M-Pesa suspense for {$payment->reference}",
            ]);
        }

        Payout::factory()->count(4)->create(['merchant_id' => $merchant->id]);
        Settlement::factory()->count(3)->create(['merchant_id' => $merchant->id]);
        Refund::factory()->count(3)->create(['merchant_id' => $merchant->id]);
        Dispute::factory()->count(3)->create(['merchant_id' => $merchant->id]);
        PaymentLink::factory()->count(3)->create(['merchant_id' => $merchant->id]);

        $plans = Plan::factory()->count(3)->create(['merchant_id' => $merchant->id]);
        Subscription::factory()->count(3)->create([
            'merchant_id' => $merchant->id,
            'plan_id' => $plans->random()->id,
        ]);
        Subscriber::factory()->count(3)->create([
            'merchant_id' => $merchant->id,
            'plan_id' => $plans->random()->id,
        ]);

        Product::factory()->count(3)->create(['merchant_id' => $merchant->id]);
        Storefront::factory()->count(2)->create(['merchant_id' => $merchant->id]);
        Subaccount::factory()->count(3)->create(['merchant_id' => $merchant->id]);
        Terminal::factory()->count(3)->create(['merchant_id' => $merchant->id]);

        ApiKey::factory()->create([
            'merchant_id' => $merchant->id,
            'created_by' => $owner->id,
            'label' => 'Production server',
            'prefix' => 'pk_live_9f2c…',
            'env' => 'live',
            'status' => 'active',
        ]);
        ApiKey::factory()->create([
            'merchant_id' => $merchant->id,
            'created_by' => $owner->id,
            'label' => 'Sandbox',
            'prefix' => 'pk_test_44ab…',
            'env' => 'test',
            'status' => 'active',
        ]);

        $endpoint = WebhookEndpoint::factory()->create([
            'merchant_id' => $merchant->id,
            'url' => 'https://merchant.co.ke/hooks',
        ]);
        WebhookDelivery::factory()->count(3)->create([
            'merchant_id' => $merchant->id,
            'webhook_endpoint_id' => $endpoint->id,
        ]);

        AuditLog::factory()->count(6)->create(['merchant_id' => $merchant->id]);
        Report::factory()->create(['merchant_id' => $merchant->id, 'requested_by' => $owner->id]);

        foreach ([
            ['USD/KES', 'USD', 'KES', 148.50, 0.2],
            ['EUR/KES', 'EUR', 'KES', 162.30, -0.1],
            ['GBP/KES', 'GBP', 'KES', 189.75, 0.4],
            ['NGN/KES', 'NGN', 'KES', 0.32, 0.0],
        ] as [$pair, $from, $to, $rate, $change]) {
            FxRate::factory()->create(compact('pair', 'from', 'to', 'rate', 'change'));
        }
    }
}
