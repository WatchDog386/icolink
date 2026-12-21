<?php

namespace App\Http\Controllers\Api\V1\Admin\Concerns;

use Illuminate\Database\Eloquent\Model;

trait BillingCalculations
{
    /**
     * @param  array<string, mixed>  $data
     * @return array{items: list<array{description: string, quantity: int, unit_price: int, amount: int}>, subtotal: int, tax_rate: float, tax_amount: int, discount: int, discount_type: string, total: int}
     */
    protected function computeBilling(array $data): array
    {
        $rawItems = $data['items'] ?? [];
        if (! is_array($rawItems) || $rawItems === []) {
            $rawItems = [[
                'description' => $data['plan_name'] ?? 'Custom',
                'quantity' => 1,
                'unit_price' => (int) ($data['plan_price'] ?? 0),
            ]];
        }

        $items = [];
        foreach ($rawItems as $item) {
            $quantity = max(1, (int) ($item['quantity'] ?? 1));
            $unitPrice = max(0, (int) ($item['unit_price'] ?? $item['unitPrice'] ?? 0));
            $items[] = [
                'description' => (string) ($item['description'] ?? 'Item'),
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'amount' => $quantity * $unitPrice,
            ];
        }

        $subtotal = array_sum(array_column($items, 'amount'));
        $taxRate = round(max(0.0, min(100.0, (float) ($data['tax_rate'] ?? 0))), 2);
        $taxAmount = (int) round($subtotal * $taxRate / 100);
        $discount = max(0, (int) ($data['discount'] ?? 0));
        $discountType = in_array(($data['discount_type'] ?? 'none'), ['percentage', 'fixed', 'none'], true)
            ? (string) ($data['discount_type'] ?? 'none')
            : 'none';

        $discountAmount = match ($discountType) {
            'percentage' => (int) round($subtotal * min(100, $discount) / 100),
            'fixed' => $discount,
            default => 0,
        };

        return [
            'items' => $items,
            'subtotal' => $subtotal,
            'tax_rate' => $taxRate,
            'tax_amount' => $taxAmount,
            'discount' => $discount,
            'discount_type' => $discountType,
            'total' => max(0, $subtotal + $taxAmount - $discountAmount),
        ];
    }

    /**
     * @param  class-string<Model>  $modelClass
     */
    protected function nextDocumentNumber(string $modelClass, string $column, string $prefix): string
    {
        $period = $prefix.'-'.now()->format('Ym').'-';
        $latest = $modelClass::where($column, 'like', $period.'%')
            ->orderByDesc($column)
            ->value($column);

        $sequence = $latest ? ((int) substr($latest, strlen($period))) + 1 : 1;

        return $period.str_pad((string) $sequence, 4, '0', STR_PAD_LEFT);
    }
}
