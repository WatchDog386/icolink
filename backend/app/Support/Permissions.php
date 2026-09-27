<?php

namespace App\Support;

/**
 * What each team role may do, the same table the dashboard shows on its
 * Roles page (src/components/app/live/settings.tsx, PERMISSIONS). Reading
 * transactions, customers and reports is open to every role; everything
 * that changes something is listed here.
 */
final class Permissions
{
    /** @var list<string> */
    public const ROLES = ['admin', 'operations', 'support', 'developer', 'viewer'];

    /** @var array<string, list<string>> */
    public const ABILITIES = [
        // Issue refunds.
        'refunds.create' => ['admin', 'operations', 'support'],
        // Record and respond to disputes.
        'disputes.manage' => ['admin', 'operations', 'support'],
        // Send transfers from the balance.
        'transfers.create' => ['admin', 'operations'],
        // Change where settlements are paid.
        'payout-accounts.manage' => ['admin'],
        // API keys and webhooks.
        'developers.manage' => ['admin', 'developer'],
        // Invite, change and remove team members.
        'team.manage' => ['admin'],
        // Business settings.
        'settings.update' => ['admin'],
        // Create payments, links, customers, plans, products and the like
        // from the dashboard.
        'commerce.manage' => ['admin', 'operations'],
        // Finish test-mode payments by hand.
        'payments.simulate' => ['admin', 'operations', 'developer'],
    ];

    public static function allows(?string $role, string $ability): bool
    {
        return $role !== null && in_array($role, self::ABILITIES[$ability] ?? [], true);
    }
}
