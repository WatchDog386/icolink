<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_requests', function (Blueprint $table) {
            $table->id();
            $table->string('public_id')->unique();
            $table->string('source')->default('contact_form')->index();
            $table->string('name');
            $table->string('phone');
            $table->string('email')->nullable();
            $table->string('location')->nullable()->index();
            $table->text('address')->nullable();
            $table->string('reason')->nullable();
            $table->string('topic')->nullable();
            $table->text('message')->nullable();
            $table->foreignId('package_id')->nullable()->constrained('internet_packages')->nullOnDelete();
            $table->string('package_name')->nullable();
            $table->string('plan_speed')->nullable();
            $table->bigInteger('plan_price')->default(0);
            $table->string('status')->default('new')->index();
            $table->text('admin_notes')->nullable();
            $table->foreignId('client_account_id')->nullable()->constrained('client_accounts')->nullOnDelete();
            $table->timestamp('contacted_at')->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_requests');
    }
};
