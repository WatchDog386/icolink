<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->string('public_id')->unique();
            $table->string('invoice_number')->unique();
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone')->nullable();
            $table->string('customer_location')->nullable();
            $table->string('client_account_number')->nullable()->index();
            $table->string('plan_name')->default('Custom');
            $table->bigInteger('plan_price')->default(0);
            $table->string('plan_speed')->nullable();
            $table->json('items')->nullable();
            $table->json('features')->nullable();
            $table->string('connection_type')->default('Fiber Optic');
            $table->date('invoice_date');
            $table->date('due_date');
            $table->string('status')->default('draft')->index();
            $table->string('payment_method')->default('mobile_money');
            $table->string('payment_terms')->default('Due upon receipt');
            $table->bigInteger('subtotal')->default(0);
            $table->decimal('tax_rate', 5, 2)->default(0);
            $table->bigInteger('tax_amount')->default(0);
            $table->bigInteger('discount')->default(0);
            $table->string('discount_type')->default('none');
            $table->bigInteger('total_amount')->default(0);
            $table->bigInteger('amount_paid')->default(0);
            $table->bigInteger('balance_due')->default(0);
            $table->text('notes')->nullable();
            $table->text('terms')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->json('payment_history')->nullable();
            $table->string('billing_cycle')->default('monthly');
            $table->date('next_billing_date')->nullable();
            $table->boolean('sent_to_customer')->default(false);
            $table->timestamp('last_sent_at')->nullable();
            $table->unsignedInteger('send_count')->default(0);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
