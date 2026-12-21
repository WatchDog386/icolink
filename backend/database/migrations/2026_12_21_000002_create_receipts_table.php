<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('receipts', function (Blueprint $table) {
            $table->id();
            $table->string('public_id')->unique();
            $table->string('receipt_number')->unique();
            $table->foreignId('invoice_id')->nullable()->constrained('invoices')->nullOnDelete();
            $table->string('invoice_number')->nullable()->index();
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone')->nullable();
            $table->string('customer_location')->nullable();
            $table->json('items')->nullable();
            $table->bigInteger('subtotal')->default(0);
            $table->decimal('tax_rate', 5, 2)->default(0);
            $table->bigInteger('tax_amount')->default(0);
            $table->bigInteger('discount')->default(0);
            $table->string('discount_type')->default('none');
            $table->bigInteger('total')->default(0);
            $table->bigInteger('amount_paid')->default(0);
            $table->bigInteger('balance')->default(0);
            $table->string('payment_method')->default('mobile_money');
            $table->date('payment_date');
            $table->date('receipt_date');
            $table->string('status')->default('issued')->index();
            $table->text('service_description')->nullable();
            $table->string('plan_name')->nullable();
            $table->bigInteger('plan_price')->default(0);
            $table->string('plan_speed')->nullable();
            $table->text('notes')->nullable();
            $table->text('terms')->nullable();
            $table->string('payment_reference')->nullable();
            $table->string('transaction_id')->nullable();
            $table->string('bank_reference')->nullable();
            $table->boolean('sent_to_customer')->default(false);
            $table->boolean('sent_via_email')->default(false);
            $table->timestamp('sent_at')->nullable();
            $table->unsignedInteger('send_count')->default(0);
            $table->bigInteger('refund_amount')->default(0);
            $table->text('refund_reason')->nullable();
            $table->timestamp('refunded_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('receipts');
    }
};
